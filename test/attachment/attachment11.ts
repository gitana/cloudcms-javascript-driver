import * as CloudCMS from "../..";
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

describe('attachment11', function () {
    it('should transform an attachment into another attachment', async function () {

        var session = await CloudCMS.connect();

        var repository = await session.createRepository();
        var branchId = "master";

        // a 220x54 PNG
        var image = fs.readFileSync(path.resolve(__dirname, "cloudcms.png"));

        var node = await session.createNode(repository, branchId, { "title": "my node" });
        await session.uploadAttachment(repository, branchId, node, "original", image, "image/png", "cloudcms.png");

        // Transform into a second attachment on the same node
        var response = await session.transformAttachment(repository, branchId, node, "original", "thumbnail", "image/png", true, {
            "width": 110,
            "height": 27
        });
        assert.isOk(response);

        // the source, the transformed target, and the backup copy of the
        // source that the server writes as "_original_original"
        var attachments = await session.listAttachments(repository, branchId, node);
        assert.equal(attachments.size, 3);
        assert.isOk(attachments.rows.find((row: any) => row.attachmentId === "_original_original"));

        var thumbnail = attachments.rows.find((row: any) => row.attachmentId === "thumbnail");
        assert.isOk(thumbnail);
        assert.equal(thumbnail.contentType, "image/png");

        // The target has the requested dimensions
        var downloaded = await streamToData(await session.downloadAttachment(repository, branchId, node, "thumbnail"));
        assert.deepEqual(pngSize(downloaded), { width: 110, height: 27 });

        // The source is left alone
        var original = await streamToData(await session.downloadAttachment(repository, branchId, node, "original"));
        assert.deepEqual(original, image);

        // Transform again, over the top of the existing target
        await session.transformAttachment(repository, branchId, node, "original", "thumbnail", "image/png", true, {
            "width": 44,
            "height": 11
        });

        downloaded = await streamToData(await session.downloadAttachment(repository, branchId, node, "thumbnail"));
        assert.deepEqual(pngSize(downloaded), { width: 44, height: 11 });

        attachments = await session.listAttachments(repository, branchId, node);
        assert.equal(attachments.size, 3);
    });
});
