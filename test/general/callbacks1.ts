import * as CloudCMS from "../..";
var assert = require('chai').assert;

// calls a session method in callback style, resolving with the (err, result) it hands back.
// fails if the callback is never called.
function viaCallback (fn: (cb: (err: any, result?: any) => void) => any): Promise<{ err: any, result: any }> {
    return new Promise((resolve, reject) => {
        var timer = setTimeout(() => reject(new Error("callback was never called")), 20000);
        fn(function (err, result) {
            clearTimeout(timer);
            resolve({ err: err, result: result });
        });
    });
}

describe('callbacks1', function () {

    it('should call back from node methods when optional arguments are left off', async function () {

        var session = await CloudCMS.connect();

        var repository = await session.createRepository();
        var branchId = "master";

        await session.createNode(repository, branchId, { "title": "folder1" }, { "parentPath": "/" });
        var node = await session.createNode(repository, branchId, { "title": "node1" }, { "parentPath": "/folder1" });

        // readNode, with the optional path left off
        var r: any = await viaCallback(cb => session.readNode(repository, branchId, node._doc, cb));
        assert.isNull(r.err);
        assert.equal(r.result._doc, node._doc);

        // queryNodes, with pagination left off
        r = await viaCallback(cb => session.queryNodes(repository, branchId, { "title": "node1" }, cb));
        assert.isNull(r.err);
        assert.equal(r.result.rows.length, 1);

        // queryOneNode hands back the node itself
        r = await viaCallback(cb => session.queryOneNode(repository, branchId, { "title": "node1" }, cb));
        assert.isNull(r.err);
        assert.equal(r.result._doc, node._doc);

        // resolveNodePath / resolveNodePaths hand back the path(s), as they do when awaited
        r = await viaCallback(cb => session.resolveNodePath(repository, branchId, node, cb));
        assert.isNull(r.err);
        assert.equal(r.result, "/folder1/node1");

        r = await viaCallback(cb => session.resolveNodePaths(repository, branchId, node, cb));
        assert.isNull(r.err);
        assert.isAbove(Object.keys(r.result).length, 0);

        // refreshNode
        r = await viaCallback(cb => session.refreshNode(repository, branchId, node, cb));
        assert.isNull(r.err);

        // addNodeFeature, with the optional config left off
        r = await viaCallback(cb => session.addNodeFeature(repository, branchId, node, "f:indexable", cb));
        assert.isNull(r.err);

        // changeNodeQName
        r = await viaCallback(cb => session.changeNodeQName(repository, branchId, node, "custom:node1", cb));
        assert.isNull(r.err);
        var reread: any = await session.readNode(repository, branchId, node._doc);
        assert.equal(reread._qname, "custom:node1");

        // reference builders hand back (err, ref)
        r = await viaCallback(cb => session.buildNodeBranchReference(repository, branchId, node, cb));
        assert.isNull(r.err);
        assert.match(r.result, /^node:\/\//);

        r = await viaCallback(cb => session.getPlatformId(cb));
        assert.isNull(r.err);
        assert.isString(r.result);
    });

    it('should hand errors to the callback instead of rejecting', async function () {

        var session = await CloudCMS.connect();

        var rejections: any[] = [];
        var onRejection = (reason: any) => rejections.push(reason);
        process.on("unhandledRejection", onRejection);

        try
        {
            var r: any = await viaCallback(cb => session.resolveNodePath("does-not-exist", "master", "does-not-exist", cb));
            assert.isOk(r.err);

            // give any stray rejection a chance to surface
            await new Promise(resolve => setTimeout(resolve, 100));
            assert.equal(rejections.length, 0);
        }
        finally
        {
            process.removeListener("unhandledRejection", onRejection);
        }
    });

    it('should not modify the pagination or query passed in', async function () {

        var session = await CloudCMS.connect();

        var repository = await session.createRepository();
        var branchId = "master";
        await session.createNode(repository, branchId, { "title": "node1" });

        var query = { "title": "node1" };
        var pagination: any = { "limit": 5, "fields": { "title": 1 } };

        var result: any = await session.queryNodes(repository, branchId, query, pagination);
        assert.equal(result.rows.length, 1);

        assert.deepEqual(query, { "title": "node1" });
        assert.deepEqual(pagination, { "limit": 5, "fields": { "title": 1 } });

        // reusing the same pagination still applies the fields
        result = await session.queryNodes(repository, branchId, query, pagination);
        assert.equal(result.rows.length, 1);
        assert.notProperty(result.rows[0], "description");
    });

    it('should send the right requests from methods that previously dropped the callback', async function () {

        var session: any = await CloudCMS.connect();

        // cache the platform ID before the engine is stubbed out
        await session.getPlatformId();

        // record requests instead of sending them
        var calls: any[] = [];
        for (let method of ["get", "post", "put", "del", "patch", "download"])
        {
            session.engine[method] = function (uri: string, qs: any, ...rest: any[]) {
                var callback = rest[rest.length - 1];
                var payload = ["post", "put", "patch"].includes(method) ? rest[0] : undefined;
                calls.push({ method, uri, qs, payload, hasCallback: typeof callback === "function" });
                callback(null, { "ok": true });
            };
        }

        var check = async function (fn: (cb: any) => any) {
            calls = [];
            var r = await viaCallback(fn);
            assert.isNull(r.err);
            assert.equal(calls.length, 1);
            var call = calls[0];
            assert.isTrue(call.hasCallback);
            assert.notStrictEqual(typeof call.qs, "function");
            assert.notStrictEqual(typeof call.payload, "function");
            assert.notInclude(call.uri, "function");
            return call;
        };

        var call = await check(cb => session.readJob("job1", cb));
        assert.equal(call.uri, "/jobs/job1");

        call = await check(cb => session.pollJob("job1", cb));
        assert.equal(call.uri, "/jobs/job1/poll");

        call = await check(cb => session.downloadJobAttachment("job1", cb));
        assert.equal(call.uri, "/jobs/job1/attachments/default");

        call = await check(cb => session.transitionEditorialFlow("wf1", "approve", cb));
        assert.equal(call.qs.route, "approve");

        call = await check(cb => session.assignDataStore("stack1", "repo1", "repository", "content", cb));
        assert.deepInclude(call.qs, { "type": "repository", "id": "repo1", "key": "content" });

        call = await check(cb => session.unassignDataStore("stack1", "content", cb));
        assert.equal(call.qs.key, "content");

        call = await check(cb => session.changeNodeTypeQName("r", "b", "n", "custom:type", cb));
        assert.equal(call.qs.type, "custom:type");

        call = await check(cb => session.listVersions("r", "b", "n", cb));
        assert.equal(call.uri, "/repositories/r/branches/b/nodes/n/versions");

        call = await check(cb => session.exportArchive("node://p/r/b/n", { "group": "g", "artifact": "a", "version": "1", "vault": "vault1" }, {}, cb));
        assert.equal(call.qs.vault, "vault1");

        // importArchiveToPlatform builds a platform reference
        call = await check(cb => session.importArchiveToPlatform({ "group": "g", "artifact": "a", "version": "1" }, {}, cb));
        assert.match(call.qs.target, /^platform:\/\//);
    });
});
