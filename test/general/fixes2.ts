import * as CloudCMS from "../..";
const UtilitySession = require("../../src/session/utility/session");
var assert = require('chai').assert;

// replaces the session's engine methods with ones that record each request and succeed
function recordRequests (session: any) {
    var calls: any[] = [];
    for (let method of ["get", "post", "put", "del", "patch", "download"])
    {
        session.engine[method] = function (uri: string, qs: any, ...rest: any[]) {
            var callback = rest[rest.length - 1];
            var payload = ["post", "put", "patch"].includes(method) ? rest[0] : undefined;
            calls.push({ method, uri, qs, payload });
            var result = { "_doc": "result1" };
            return (typeof callback === "function") ? callback(null, result) : Promise.resolve(result);
        };
    }
    return calls;
}

describe('fixes2', function () {

    it('should reset a branch on the server', async function () {

        var session = await CloudCMS.connect();

        var repository = await session.createRepository();
        var branch: any = await session.readBranch(repository, "master");
        var tip = branch.tip;

        await session.createNode(repository, "master", { "title": "after the tip" });

        // starts a reset job (the URL used to be malformed, so the server rejected it)
        var job: any = await session.resetBranch(repository, "master", tip);
        assert.isString(job._doc);
    });

    it('should build repository references and import into a repository', async function () {

        var session: any = await CloudCMS.connect();

        var platformId = await session.getPlatformId();

        var ref = await session.buildRepositoryReference("repo1");
        assert.equal(ref, `repository://${platformId}/repo1`);

        var viaCallback = await new Promise((resolve, reject) => {
            session.buildRepositoryReference({ "_doc": "repo2" }, (err: any, result: any) => err ? reject(err) : resolve(result));
        });
        assert.equal(viaCallback, `repository://${platformId}/repo2`);

        var calls = recordRequests(session);
        await session.importArchiveToRepository("repo1", { "group": "g", "artifact": "a", "version": "1" }, {});
        assert.equal(calls.length, 1);
        assert.equal(calls[0].uri, "/transfer/import");
        assert.equal(calls[0].qs.target, `repository://${platformId}/repo1`);
    });

    it('should send the right requests', async function () {

        var session: any = await CloudCMS.connect();
        var calls = recordRequests(session);

        // resetBranch
        await session.resetBranch("repo1", "master", "changeset1");
        assert.equal(calls[0].uri, "/repositories/repo1/branches/master/reset/start");
        assert.equal(calls[0].qs.id, "changeset1");

        // readRelease calls back
        calls.length = 0;
        var release = await new Promise((resolve, reject) => {
            var timer = setTimeout(() => reject(new Error("callback was never called")), 5000);
            session.readRelease("repo1", "release1", (err: any, result: any) => {
                clearTimeout(timer);
                err ? reject(err) : resolve(result);
            });
        });
        assert.isOk(release);
        assert.equal(calls[0].uri, "/repositories/repo1/releases/release1");

        // createNode's "filepath" option is sent as filePath
        calls.length = 0;
        await session.createNode("repo1", "master", { "title": "x" }, { "filepath": "/a/b.txt" });
        assert.equal(calls[0].qs.filePath, "/a/b.txt");
        assert.notProperty(calls[0].qs, "fileName");

        // startBranchChanges doesn't modify the pagination passed in
        calls.length = 0;
        var pagination = { "skip": 5 };
        await session.startBranchChanges("repo1", "source1", "target1", pagination);
        assert.deepEqual(pagination, { "skip": 5 });
        assert.equal(calls[0].qs.skip, 5);
        assert.equal(calls[0].qs.limit, 9999999);
        assert.equal(calls[0].qs.id, "source1");
    });

    it('should keep branchesById and branchesByTitle separate', async function () {

        var session = Object.create(UtilitySession.prototype);
        var master = { "_doc": "b1", "title": "Master" };
        var other = { "_doc": "b2", "title": "Other" };
        session._branches = [master, other];

        var byTitle = await session.branchesByTitle();
        var byId = await session.branchesById();

        assert.deepEqual(Object.keys(byTitle).sort(), ["Master", "Other"]);
        assert.deepEqual(Object.keys(byId).sort(), ["b1", "b2"]);
        assert.strictEqual(byTitle["Master"], master);
        assert.strictEqual(byId["b1"], master);
    });
});
