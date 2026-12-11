module.exports = function(Session)
{
    var Helper = require("../../../helper");

    class JobSession extends Session
    {
        readJob(job)
        {
            var jobId = this.acquireId(job);
            var callback = this.extractOptionalCallback(arguments);

            return this.get("/jobs/" + jobId, {}, callback);
        }

        queryJobs(query, pagination)
        {
            var callback = this.extractOptionalCallback(arguments);
            return this.post("/jobs/query", pagination, query, callback);
        }

        killJob(job)
        {
            var jobId = this.acquireId(job);
            var callback = this.extractOptionalCallback(arguments);

            return this.post("/jobs/" + jobId + "/kill", {}, {}, callback);
        }

        downloadJobAttachment(job, attachmentId, opts)
        {
            var jobId = this.acquireId(job);
            var callback = this.extractOptionalCallback(arguments);

            if (!attachmentId || Helper.isFunction(attachmentId)) {
                attachmentId = "default";
            }

            return this.download(`/jobs/${jobId}/attachments/${attachmentId}`, opts, callback);
        }

        async pollJob(job)
        {
            var jobId = this.acquireId(job);
            var callback = this.extractOptionalCallback(arguments);

            return this.get("/jobs/" + jobId + "/poll", {}, callback);
        }

        async waitForJobCompletion(job)
        {
            const jobId = this.acquireId(job);
            var callback = this.extractOptionalCallback(arguments);
            var self = this;

            const _wait = async () => {
                job = await this.readJob(jobId);
                if (job.state === "FINISHED") {
                    return;
                }
                else if (job.state === "ERROR") {
                    throw new Error(`Job failed: ${jobId}`)
                }
                else {
                    await new Promise(r => setTimeout(r, 1000)); // wait a second
                    return _wait();            
                }
            }

            try
            {
                await _wait();
            }
            catch (err)
            {
                // with a callback, the error goes to the callback (rejecting as well would be unhandled)
                if (callback) return callback.call(self, err, job);
                throw err;
            }

            // in 4.0, it might be better to hand back the job result which is a separate record
            if (callback) callback.call(self, null, job);
            return job;
        }

        async pollForJobCompletion(job)
        {
            var self = this;

            const jobId = this.acquireId(job);
            var callback = this.extractOptionalCallback(arguments);

            const _wait = async () => {
                job = await self.pollJob(jobId);
                if (job.state === "FINISHED") {
                    return;
                }
                else if (job.state === "ERROR") {
                    throw new Error(`Job failed: ${jobId}`)
                }
                else {
                    await new Promise(r => setTimeout(r, 1000)); // wait a second
                    return _wait();
                }
            }

            try
            {
                await _wait();
            }
            catch (err)
            {
                // with a callback, the error goes to the callback (rejecting as well would be unhandled)
                if (callback) return callback.call(self, err, job);
                throw err;
            }

            // in 4.0, it might be better to hand back the job result which is a separate record
            if (callback) callback.call(self, null, job);
            return job;
        }

    }

    return JobSession;
};