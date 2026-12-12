/**
 * Publishes the API documentation (built into docs/ by `npm run docs`) to the CDN.
 *
 * Uploads it twice, once under the current version and once under "latest", following the same
 * layout as gitana-javascript-driver:
 *
 *   s3://code.cloudcms.com/cloudcms-javascript-driver/<version>/jsdoc/
 *   s3://code.cloudcms.com/cloudcms-javascript-driver/latest/jsdoc/
 *
 * and then invalidates both paths in CloudFront.
 *
 * Files are uploaded without an ACL. CloudFront reads code.cloudcms.com through an origin access
 * control that the bucket policy grants, so files don't need to be public themselves. (With the bucket's
 * ACLs disabled, an upload that sets an ACL fails.)
 *
 * CREDENTIALS
 *
 * Uploads go through the AWS CLI, using whatever credentials it resolves. With AWS SSO:
 *
 *   export AWS_PROFILE=<profile>
 *   aws sso login
 *   npm run docs:publish
 *
 * Before uploading, the script checks that the credentials work. If they don't (for example, the SSO
 * session has expired), it stops without uploading anything and says to run `aws sso login`.
 *
 * SETTINGS
 *
 *   CLOUDCMS_CDN_BUCKET             the bucket (defaults to code.cloudcms.com)
 *   CLOUDCMS_CDN_DISTRIBUTION_ID    the CloudFront distribution to invalidate (defaults to E1QJ0Z2YA8RCEN,
 *                                   the one in front of code.cloudcms.com)
 *
 * These can also come from ../settings/__aws.json, the file gitana-javascript-driver's publish script
 * reads. Its static "key" and "secret" are only used when AWS_PROFILE isn't set, so that they never
 * override an SSO login:
 *
 *   {
 *       "key": "...", "secret": "...", "region": "...", "bucket": "...",
 *       "cloudfrontDistributionIds": { "cloudcms-javascript-driver": "..." }
 *   }
 *
 * Usage: node scripts/publish-docs.mjs [--dry-run]
 */

import { readFile, access } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const NAME = "cloudcms-javascript-driver";
const DEFAULT_BUCKET = "code.cloudcms.com";
const DEFAULT_DISTRIBUTION_ID = "E1QJ0Z2YA8RCEN";   // the CloudFront distribution in front of code.cloudcms.com

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const docsDir = path.join(rootDir, "docs");
const settingsPath = path.resolve(rootDir, "..", "settings", "__aws.json");

const dryRun = process.argv.includes("--dry-run");
const profile = process.env.AWS_PROFILE || null;

var readSettings = async function()
{
    try
    {
        return JSON.parse(await readFile(settingsPath, "utf8"));
    }
    catch (e)
    {
        return {};
    }
};

var run = function(args, env)
{
    console.log((dryRun ? "[dry run] " : "") + "aws " + args.join(" "));

    if (dryRun)
    {
        return;
    }

    var result = spawnSync("aws", args, { "stdio": "inherit", "env": env });

    if (result.error)
    {
        throw new Error("failed to run the aws CLI - is it installed? " + result.error.message);
    }
    if (result.status !== 0)
    {
        throw new Error("aws " + args[0] + " " + args[1] + " exited with code " + result.status);
    }
};

// the docs must exist - syncing an empty folder with --delete would wipe the published docs
try
{
    await access(path.join(docsDir, "index.html"));
}
catch (e)
{
    console.error("docs/index.html is missing - run `npm run docs` first");
    process.exit(1);
}

const pkg = JSON.parse(await readFile(path.join(rootDir, "package.json"), "utf8"));
const settings = await readSettings();

const bucket = process.env.CLOUDCMS_CDN_BUCKET || settings.bucket || DEFAULT_BUCKET;
const distributionId = process.env.CLOUDCMS_CDN_DISTRIBUTION_ID || (settings.cloudfrontDistributionIds || {})[NAME] || DEFAULT_DISTRIBUTION_ID;

const env = Object.assign({}, process.env);
if (profile)
{
    // a named (for example, SSO) profile: let the CLI resolve it. Static keys in the environment would
    // take precedence over the profile, so drop them.
    delete env.AWS_ACCESS_KEY_ID;
    delete env.AWS_SECRET_ACCESS_KEY;
    delete env.AWS_SESSION_TOKEN;
}
else
{
    // no profile: fall back to static keys from the settings file, if it has them
    if (settings.key) env.AWS_ACCESS_KEY_ID = settings.key;
    if (settings.secret) env.AWS_SECRET_ACCESS_KEY = settings.secret;
}
if (settings.region && !env.AWS_DEFAULT_REGION && !env.AWS_REGION) env.AWS_DEFAULT_REGION = settings.region;

// returns the caller ARN if the credentials work, otherwise null
var whoAmI = function()
{
    var result = spawnSync("aws", ["sts", "get-caller-identity", "--query", "Arn", "--output", "text"], { "env": env, "encoding": "utf8" });
    if (result.error)
    {
        throw new Error("failed to run the aws CLI - is it installed? " + result.error.message);
    }
    return (result.status === 0) ? result.stdout.trim() : null;
};

if (!dryRun)
{
    var identity = whoAmI();

    if (!identity)
    {
        console.error("no working AWS credentials" + (profile ? " for profile " + profile : "") + ". If you use AWS SSO, sign in first:");
        console.error("");
        if (!profile)
        {
            console.error("    export AWS_PROFILE=<profile>");
        }
        console.error("    aws sso login");
        console.error("    npm run docs:publish");
        process.exit(1);
    }

    console.log("using AWS identity " + identity + (profile ? " (profile " + profile + ")" : ""));
}

console.log("publishing the " + pkg.name + " " + pkg.version + " API docs to s3://" + bucket + "/" + NAME);

// --delete removes pages that no longer exist; it only affects the jsdoc/ folder of each target.
const targets = [pkg.version, "latest"];
for (const target of targets)
{
    run(["s3", "sync", docsDir, "s3://" + bucket + "/" + NAME + "/" + target + "/jsdoc", "--delete"], env);
}

if (distributionId)
{
    run([
        "cloudfront", "create-invalidation",
        "--distribution-id", distributionId,
        "--paths", ...targets.map(target => "/" + NAME + "/" + target + "/jsdoc/*")
    ], env);
}
else
{
    console.log("no CloudFront distribution configured - skipping invalidation (set CLOUDCMS_CDN_DISTRIBUTION_ID)");
}

console.log(dryRun ? "dry run complete - nothing was uploaded" : "done");
