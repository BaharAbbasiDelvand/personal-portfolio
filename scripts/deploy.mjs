import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep, extname } from "node:path";
import {
    S3Client,
    PutObjectCommand,
    ListObjectsV2Command,
    DeleteObjectsCommand,
} from "@aws-sdk/client-s3";
import {
    CloudFrontClient,
    CreateInvalidationCommand,
    GetInvalidationCommand,
} from "@aws-sdk/client-cloudfront";

const BUILD = process.argv[2] || "build";
const BUCKET = "baharcantfly-portfolio";
const BUCKET_REGION = "us-east-2";
const DISTRIBUTION = "E3AK6HDLAY3P9C";
const NO_CACHE = "no-cache, max-age=0, must-revalidate";
const IMMUTABLE = "public, max-age=31536000, immutable";
const NO_CACHE_KEYS = new Set(["index.html", "Resume.pdf"]);

const CONTENT_TYPES = {
    ".html": "text/html",
    ".js": "application/javascript",
    ".css": "text/css",
    ".json": "application/json",
    ".map": "application/json",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".gif": "image/gif",
    ".ico": "image/x-icon",
    ".pdf": "application/pdf",
    ".txt": "text/plain",
    ".ttf": "font/ttf",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
};

const s3 = new S3Client({ region: BUCKET_REGION });
const cf = new CloudFrontClient({ region: "us-east-1" });

const walk = (dir) => {
    const out = [];
    for (const entry of readdirSync(dir)) {
        const full = join(dir, entry);
        if (statSync(full).isDirectory()) out.push(...walk(full));
        else out.push(full);
    }
    return out;
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const run = async () => {
    const files = walk(BUILD);
    const localKeys = new Set();
    for (const full of files) {
        const key = relative(BUILD, full).split(sep).join("/");
        localKeys.add(key);
        const type = CONTENT_TYPES[extname(full).toLowerCase()] || "application/octet-stream";
        const cache = NO_CACHE_KEYS.has(key) ? NO_CACHE : IMMUTABLE;
        await s3.send(
            new PutObjectCommand({
                Bucket: BUCKET,
                Key: key,
                Body: readFileSync(full),
                ContentType: type,
                CacheControl: cache,
            })
        );
    }
    console.log(`uploaded ${localKeys.size} objects`);

    const remoteKeys = [];
    let token;
    do {
        const page = await s3.send(
            new ListObjectsV2Command({ Bucket: BUCKET, ContinuationToken: token })
        );
        for (const obj of page.Contents || []) remoteKeys.push(obj.Key);
        token = page.IsTruncated ? page.NextContinuationToken : undefined;
    } while (token);

    const stale = remoteKeys.filter((k) => !localKeys.has(k));
    if (stale.length) {
        await s3.send(
            new DeleteObjectsCommand({
                Bucket: BUCKET,
                Delete: { Objects: stale.map((Key) => ({ Key })), Quiet: true },
            })
        );
        console.log(`deleted ${stale.length} stale objects`);
    } else {
        console.log("no stale objects");
    }

    const created = await cf.send(
        new CreateInvalidationCommand({
            DistributionId: DISTRIBUTION,
            InvalidationBatch: {
                Paths: { Quantity: 1, Items: ["/*"] },
                CallerReference: String(Date.now()),
            },
        })
    );
    const id = created.Invalidation.Id;
    console.log(`invalidation ${id} created`);

    for (let i = 0; i < 60; i += 1) {
        const got = await cf.send(
            new GetInvalidationCommand({ DistributionId: DISTRIBUTION, Id: id })
        );
        if (got.Invalidation.Status === "Completed") {
            console.log(`invalidation ${id} Completed`);
            return;
        }
        await sleep(10000);
    }
    console.log(`invalidation ${id} still pending (continuing)`);
};

run().catch((err) => {
    console.error(err);
    process.exit(1);
});
