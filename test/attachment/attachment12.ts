import * as CloudCMS from "../..";
import Node from "../../src/objects/Node";
var assert = require('chai').assert;
var fs = require("fs");
var path = require("path");


function streamToData (stream: NodeJS.ReadStream): Promise<Buffer> {
    const chunks = Array<any>();
    return new Promise((resolve, reject) => {
      stream.on('data', chunk => chunks.push(chunk))
      stream.on('error', reject)
      stream.on('end', () => resolve(Buffer.concat(chunks)))
    })
  }

// a PNG stores its dimensions in the IHDR chunk, at a fixed offset
function pngSize (png: Buffer) {
    return { width: png.readUInt32BE(16), height: png.readUInt32BE(20) };
}

describe('attachment12', function () {
    it('should transform an attachment via node.transformAttachment()', async function () {

        var session = await CloudCMS.connect();

        var repository = await session.createRepository();
        var branchId = "master";

        // a 220x54 PNG
        var image = fs.readFileSync(path.resolve(__dirname, "cloudcms.png"));

        // wrap the node so its methods are bound to repository / branch / node
        var obj = await session.createNode(repository, branchId, { "title": "my node" });
        var node = new Node(session, repository._doc, branchId, obj);

        await node.uploadAttachment("original", image, "image/png", "cloudcms.png");

        // Transform into a second attachment on the same node
        var response = await node.transformAttachment("original", "thumbnail", "image/png", true, {
            "width": 110,
            "height": 27
        });
        assert.isOk(response);

        // the source, the transformed target, and the backup copy of the
        // source that the server writes as "_original_original"
        var attachments = await node.listAttachments();
        assert.equal(attachments.size, 3);

        var thumbnail = attachments.rows.find((row: any) => row.attachmentId === "thumbnail");
        assert.isOk(thumbnail);
        assert.equal(thumbnail.contentType, "image/png");

        // The target has the requested dimensions
        var downloaded = await streamToData(await node.downloadAttachment("thumbnail"));
        assert.deepEqual(pngSize(downloaded), { width: 110, height: 27 });

        // The source is left alone
        var original = await streamToData(await node.downloadAttachment("original"));
        assert.deepEqual(original, image);

        // Callback style, with the optional overwrite and config arguments left off
        // (scale is unchanged, so the target matches the source dimensions)
        var callbackResponse = await new Promise((resolve, reject) => {
            node.transformAttachment("original", "copy", "image/png", function (err: any, result: any) {
                if (err) {
                    return reject(err);
                }
                resolve(result);
            });
        });
        assert.isOk(callbackResponse);

        var copy = await streamToData(await node.downloadAttachment("copy"));
        assert.deepEqual(pngSize(copy), pngSize(image));
    });
});
