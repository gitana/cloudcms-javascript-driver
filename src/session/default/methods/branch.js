module.exports = function(Session)
{
    class BranchSession extends Session
    {
        async buildBranchReference(repository, branch)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var callback = this.extractOptionalCallback(arguments);

            var platformId = await this.getPlatformId();
            var ref = `branch://${platformId}/${repositoryId}/${branchId}`;
            if (callback)
            {
                callback(null, ref);
            }

            return ref;
        }

        /**
         * Queries for branches.
         *
         * @param repository
         * @param query
         * @param pagination
         *
         * @returns {*}
         */
        queryBranches(repository, query, pagination)
        {
            var repositoryId = this.acquireId(repository);
            var callback = this.extractOptionalCallback(arguments);

            return this.post("/repositories/" + repositoryId + "/branches/query", pagination, query, callback);
        };

        /**
         * Read a branch.
         *
         * @param repository
         * @param branch
         *
         * @returns {*}
         */
        readBranch(repository, branch)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var callback = this.extractOptionalCallback(arguments);

            return this.get("/repositories/" + repositoryId + "/branches/" + branchId, {}, callback);
        };

        /**
         * Create a branch.
         *
         * @param repository
         * @param branch the existing branch to branch from
         * @param changesetId the changeset to branch from
         * @param obj properties for the new branch
         *
         * @returns {*}
         */
        createBranch(repository, branch, changesetId, obj={})
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var callback = this.extractOptionalCallback(arguments);

            var qs = {
                changeset: changesetId,
                branch: branchId
            };

            return this.post("/repositories/" + repositoryId + "/branches", qs, obj, callback);
        };

        /**
         * List branches.
         *
         * @param repository
         * @param pagination
         *
         * @returns {*}
         */
        listBranches(repository, pagination)
        {
            var repositoryId = this.acquireId(repository);
            var callback = this.extractOptionalCallback(arguments);

            var qs = {
                full: true
            };

            if (pagination) {
                qs = {
                    ...qs,
                    ...pagination
                }
            }

            return this.get("/repositories/" + repositoryId + "/branches", qs, callback);
        };

        /**
         * Deletes a branch.
         *
         * @param repository
         * @param branch
         * @returns {*}
         */
        deleteBranch(repository, branch)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var callback = this.extractOptionalCallback(arguments);

            return this.del("/repositories/" + repositoryId + "/branches/" + branchId, {}, callback);
        }

        /**
         * Updates a branch.
         *
         * @param repository
         * @param branch
         * @param obj
         */
        updateBranch(repository, branch, obj)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var callback = this.extractOptionalCallback(arguments);

            return this.put("/repositories/" + repositoryId + "/branches/" + branchId, {}, obj, callback);
        }

        /**
         * Starts a job that resets a branch to an earlier changeset.  The branch head moves back to that changeset and
         * the changesets after it are deleted.
         * @param {*} repository 
         * @param {*} branch 
         * @param {*} changeset 
         * @returns 
         */
        resetBranch(repository, branch, changeset)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var changesetId = this.acquireId(changeset);
            var callback = this.extractOptionalCallback(arguments);

            var params = {
                "id":  changesetId
            };

            return this.post("/repositories/" + repositoryId + "/branches/" + branchId + "/reset/start", params, null, callback);
        }

        startChangesetHistory(repository, branch, config)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var callback = this.extractOptionalCallback(arguments);

            return this.post(`/repositories/${repositoryId}/branches/${branchId}/history/start`, config, {}, callback);
        }

        // Branch Changes

        startBranchChanges(repository, sourceBranch, targetBranch, pagination, opts)
        {
            var repositoryId = this.acquireId(repository);
            var sourceBranchId = this.acquireId(sourceBranch);
            var targetBranchId = this.acquireId(targetBranch);
            var callback = this.extractOptionalCallback(arguments);

            // copy, so that the caller's pagination isn't modified
            var params = Object.assign({}, pagination, opts);
            if (!params.limit) {
                params.limit = 9999999;
            }
            params.id = sourceBranchId;

            return this.post(`/repositories/${repositoryId}/branches/${targetBranchId}/changes/start`, params, null, callback);
        }

        invalidateBranchChanges(repository, branch)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var callback = this.extractOptionalCallback(arguments);

            return this.post(`/repositories/${repositoryId}/branches/${branchId}/changes/invalidate`, null, null, callback);
        }

        exportBranchChanges(repository, sourceBranch, targetBranch, view)
        {
            var repositoryId = this.acquireId(repository);
            var sourceBranchId = this.acquireId(sourceBranch);
            var targetBranchId = this.acquireId(targetBranch);
            var callback = this.extractOptionalCallback(arguments);

            var params = {
                "id": sourceBranchId
            };
            if (view) {
                params["view"] = view;
            }

            return this.download(`/repositories/${repositoryId}/branches/${targetBranchId}/changes/export`, params, callback);
        }

        // merge

        mergeBranch(repository, sourceBranch, targetBranch, options)
        {
            var repositoryId = this.acquireId(repository);
            var sourceBranchId = this.acquireId(sourceBranch);
            var targetBranchId = this.acquireId(targetBranch);
            var callback = this.extractOptionalCallback(arguments);

            var params = {
                "id": sourceBranchId
            };

            var payload = {};
            if (typeof(options) === "object")
            {
                payload = JSON.parse(JSON.stringify(options));
            }

            return this.post(`/repositories/${repositoryId}/branches/${targetBranchId}/merge`, params, payload, callback);
        }

        startMergeBranch(repository, sourceBranch, targetBranch, dryRun)
        {
            var repositoryId = this.acquireId(repository);
            var sourceBranchId = this.acquireId(sourceBranch);
            var targetBranchId = this.acquireId(targetBranch);
            var callback = this.extractOptionalCallback(arguments);

            if (typeof(dryRun) !== "boolean")
            {
                dryRun = false;
            }

            var params = {
                "id": sourceBranchId,
                "dryRun": dryRun
            };

            var payload = {};

            return this.post(`/repositories/${repositoryId}/branches/${targetBranchId}/merge/start`, params, payload, callback);
        }

    }

    return BranchSession;
};
