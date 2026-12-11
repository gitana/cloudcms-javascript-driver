module.exports = function(Session)
{
    var Helper = require("../../../helper");
    var FormData = require("form-data");

    class NodeSession extends Session
    {
        async buildNodeBranchReference(repository, branch, node)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var nodeId = this.acquireId(node);
            var callback = this.extractOptionalCallback(arguments);

            var platformId = await this.getPlatformId();
            var ref = `node://${platformId}/${repositoryId}/${branchId}/${nodeId}`;
            if (callback)
            {
                callback(null, ref);
            }

            return ref;
        }

        async buildNodeChangesetReference(repository, changeset, node)
        {
            var repositoryId = this.acquireId(repository);
            var changesetId = this.acquireId(changeset);
            var nodeId = this.acquireId(node);
            var callback = this.extractOptionalCallback(arguments);

            var platformId = await this.getPlatformId();
            var ref = `node://${platformId}/${repositoryId}/${changesetId}/${nodeId}`;
            if (callback)
            {
                callback(null, ref);
            }

            return ref;
        }

        /**
         * Reads a node.
         *
         * @param repository
         * @param branch
         * @param nodeId
         * @param path optional path to the node, relative to nodeId
         * @returns {*}
         */
        readNode(repository, branch, nodeId, path)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var callback = this.extractOptionalCallback(arguments);

            var qs = {};
            if (path && !Helper.isFunction(path)) {
                qs["path"] = path;
            }

            return this.get("/repositories/" + repositoryId + "/branches/" + branchId + "/nodes/" + nodeId, qs, callback);
        }

        /**
         * Queries for nodes.
         *
         * @param repository
         * @param branch
         * @param query
         * @param pagination
         * @returns {*}
         */
        queryNodes(repository, branch, query, pagination)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var callback = this.extractOptionalCallback(arguments);

            if (pagination && pagination.fields)
            {
                // copy, so that the caller's query and pagination aren't modified
                query = Object.assign({}, query, { "_fields": pagination.fields });
                pagination = Object.assign({}, pagination);
                delete pagination.fields;
            }

            return this.post("/repositories/" + repositoryId + "/branches/" + branchId + "/nodes/query", pagination, query, callback);
        }

        async queryOneNode(repository, branch, query, pagination)
        {
            var callback = this.extractOptionalCallback(arguments);

            if (Helper.isFunction(pagination))
            {
                pagination = null;
            }

            var promise = this.queryNodes(repository, branch, query, {...pagination, limit: 1}).then(function(result) {
                if (result.rows && result.rows.length > 0)
                {
                    return result.rows[0];
                }

                return null;
            });

            return this.handleCallback(promise, callback);
        }

        /**
         * Runs a full-text search for nodes.
         *
         * @param repository
         * @param branch
         * @param search the text to search for, or a search object
         * @param pagination
         * @returns {*}
         */
        searchNodes(repository, branch, search, pagination)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var callback = this.extractOptionalCallback(arguments);

            if (Helper.isString(search))
            {
                search = {
                    "search": search
                };
            }
            

            return this.post("/repositories/" + repositoryId + "/branches/" + branchId + "/nodes/search", pagination, search, callback);
        }
        
        /**
         * Finds nodes using any combination of a query, a full-text search and a traversal.
         *
         * @param repository
         * @param branch
         * @param config any of "query", "search" and "traverse"
         * @param pagination
         * @returns {*}
         */
        findNodes(repository, branch, config, pagination)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var callback = this.extractOptionalCallback(arguments);

            return this.post("/repositories/" + repositoryId + "/branches/" + branchId + "/nodes/find", pagination, config, callback);
        }

        /**
         * Creates a node.
         *
         * @param repository
         * @param branch
         * @param obj
         * @param options
         * @returns {*}
         */
        createNode(repository, branch, obj, options)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var callback = this.extractOptionalCallback(arguments);

            var qs = {};

            if (options)
            {
                if (options["rootNodeId"]) {
                    qs["rootNodeId"] = options["rootNodeId"]
                }
                if (options["parentFolderPath"]) {
                    qs["parentFolderPath"] = options["parentFolderPath"]
                }
                if (options["filePath"]) {
                    qs["filePath"] = options["filePath"]
                }
                if (options["fileName"]) {
                    qs["fileName"] = options["fileName"]
                }
                if (options["associationTypeString"]) {
                    qs["associationTypeString"] = options["associationTypeString"]
                }

                // some others for compatibility
                if (options["filename"]) {
                    qs["fileName"] = options["filename"]
                }
                if (options["filepath"]) {
                    qs["filePath"] = options["filepath"]
                }
                if (options["parentPath"]) {
                    qs["parentFolderPath"] = options["parentPath"]
                }
            }

            return this.post("/repositories/" + repositoryId + "/branches/" + branchId + "/nodes", qs, obj, callback);
        }

        /**
         * Creates multiple nodes.
         *
         * @param repository
         * @param branch
         * @param objects
         * @returns {*}
         */
        createNodes(repository, branch, objects)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var callback = this.extractOptionalCallback(arguments);

            var formData = new FormData();

            for (var i = 0; i < objects.length; i++)
            {
                var obj = objects[i];

                formData.append("node-" + i, obj, {
                    "contentType": "application/json",
                    "filename": "node-i" + i
                });
            }

            var qs = {};

            return this.multipartPost("/repositories/" + repositoryId + "/branches/" + branchId + "/nodes", qs, formData, callback);
        }

        queryNodeRelatives(repository, branch, node, associationTypeQName, associationDirection, query, pagination)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var nodeId = this.acquireId(node);
            var callback = this.extractOptionalCallback(arguments);

            var qs = {};

            if (pagination)
            {
                for (var k in pagination)
                {
                    qs[k] = pagination[k];
                }
            }

            qs.type = associationTypeQName;
            qs.direction = associationDirection;

            if (!query) {
                query = {};
            }

            return this.post("/repositories/" + repositoryId + "/branches/" + branchId + "/nodes/" + nodeId + "/relatives/query", qs, query, callback);
        };

        queryNodeChildren(repository, branch, node, query, pagination)
        {
            var callback = this.extractOptionalCallback(arguments);

            return this.queryNodeRelatives(repository, branch, node, "a:child", "OUTGOING", query, pagination, callback);
        };

        listNodeAssociations(repository, branch, node, associationType, associationDirection, pagination)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var nodeId = this.acquireId(node);
            var callback = this.extractOptionalCallback(arguments);

            var qs = {};

            if (pagination)
            {
                for (var k in pagination)
                {
                    qs[k] = pagination[k];
                }
            }

            if (associationType)
            {
                qs.type = associationType;
            }

            if (associationDirection)
            {
                qs.direction = associationDirection;
            }

            return this.get("/repositories/" + repositoryId + "/branches/" + branchId + "/nodes/" + nodeId + "/associations", qs, callback);
        };

        listOutgoingAssociations(repository, branch, node, associationType, pagination)
        {
            var callback = this.extractOptionalCallback(arguments);

            return this.listNodeAssociations(repository, branch, node, associationType, "OUTGOING", pagination, callback);
        };

        listIncomingAssociations(repository, branch, node, associationType, pagination)
        {
            var callback = this.extractOptionalCallback(arguments);

            return this.listNodeAssociations(repository, branch, node, associationType, "INCOMING", pagination, callback);
        };

        associate(repository, branch, node, otherNode, associationType, associationDirectionality)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var nodeId = this.acquireId(node);
            var otherNodeId = this.acquireId(otherNode);
            var callback = this.extractOptionalCallback(arguments);

            var qs = {};
            qs.node = otherNodeId;

            if (associationType)
            {
                qs.type = associationType;
            }

            if (associationDirectionality)
            {
                qs.directionality = associationDirectionality;
            }

            return this.post("/repositories/" + repositoryId + "/branches/" + branchId + "/nodes/" + nodeId + "/associate", qs, {}, callback);
        }

        unassociate(repository, branch, node, otherNode, associationType, associationDirectionality)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var nodeId = this.acquireId(node);
            var otherNodeId = this.acquireId(otherNode);
            var callback = this.extractOptionalCallback(arguments);

            var qs = {};
            qs.node = otherNodeId;

            if (associationType)
            {
                qs.type = associationType;
            }

            if (associationDirectionality)
            {
                qs.directionality = associationDirectionality;
            }

            return this.post("/repositories/" + repositoryId + "/branches/" + branchId + "/nodes/" + nodeId + "/unassociate", qs, {}, callback);
        }

        associateChild(repository, branch, node, childNode)
        {
            var callback = this.extractOptionalCallback(arguments);

            return this.associate(repository, branch, node, childNode, "a:child", "DIRECTED", callback);
        }

        unassociateChild(repository, branch, node, childNode)
        {
            var callback = this.extractOptionalCallback(arguments);

            return this.unassociate(repository, branch, node, childNode, "a:child", "DIRECTED", callback);
        }

        deleteNode(repository, branch, node)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var nodeId = this.acquireId(node);
            var callback = this.extractOptionalCallback(arguments);

            return this.del("/repositories/" + repositoryId + "/branches/" + branchId + "/nodes/" + nodeId, {}, callback);
        }

        deleteNodes(repository, branch, nodes)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var callback = this.extractOptionalCallback(arguments);

            var payload = {};
            payload._docs = this.acquireIds(nodes);

            return this.post("/repositories/" + repositoryId + "/branches/" + branchId + "/nodes/delete", {}, payload, callback);
        }

        updateNode(repository, branch, node)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var nodeId = this.acquireId(node);
            var callback = this.extractOptionalCallback(arguments);

            // var obj = this.cleanNodeBeforeWrite(node);

            return this.put("/repositories/" + repositoryId + "/branches/" + branchId + "/nodes/" + nodeId, {}, node, callback);
        }

        async updateNodes(repository, branch, nodes)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var callback = this.extractOptionalCallback(arguments);

            var nodeEntries = await Promise.all(nodes.map(async node => [await this.buildNodeBranchReference(repositoryId, branchId, node), node]))
            var payload = {
                "nodes": Object.fromEntries(nodeEntries)
            };
            return this.put(`/repositories/${repositoryId}/branches/${branchId}/nodes`, {}, payload, callback);
        }

        patchNode(repository, branch, node, patchArray)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var nodeId = this.acquireId(node);
            var callback = this.extractOptionalCallback(arguments);

            return this.patch("/repositories/" + repositoryId + "/branches/" + branchId + "/nodes/" + nodeId, {}, patchArray, callback);
        }

        addNodeFeature(repository, branch, node, featureId, config)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var nodeId = this.acquireId(node);
            var callback = this.extractOptionalCallback(arguments);

            return this.post("/repositories/" + repositoryId + "/branches/" + branchId + "/nodes/" + nodeId + "/features/" + featureId, {}, (config && !Helper.isFunction(config)) ? config : {}, callback);
        }

        removeNodeFeature(repository, branch, node, featureId)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var nodeId = this.acquireId(node);
            var callback = this.extractOptionalCallback(arguments);

            return this.del("/repositories/" + repositoryId + "/branches/" + branchId + "/nodes/" + nodeId + "/features/" + featureId, {}, callback);
        }

        refreshNode(repository, branch, node)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var nodeId = this.acquireId(node);
            var callback = this.extractOptionalCallback(arguments);

            return this.post("/repositories/" + repositoryId + "/branches/" + branchId + "/nodes/" + nodeId + "/refresh", {}, {}, callback);
        }

        changeNodeQName(repository, branch, node, newQName)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var nodeId = this.acquireId(node);
            var callback = this.extractOptionalCallback(arguments);

            var params = {
                "qname": newQName
            };

            return this.post("/repositories/" + repositoryId + "/branches/" + branchId + "/nodes/" + nodeId + "/change_qname", params, {}, callback);
        }

        changeNodeTypeQName(repository, branch, node, newTypeQName)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var nodeId = this.acquireId(node);
            var callback = this.extractOptionalCallback(arguments);

            var params = {
                "type": newTypeQName
            };

            return this.post("/repositories/" + repositoryId + "/branches/" + branchId + "/nodes/" + nodeId + "/change_type", params, {}, callback);
        }

        /*
        moveNodesTo(repository, branch, sourceNodes, targetNode, targetPath)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var callback = this.extractOptionalCallback(arguments);

            var qs = {};

            var payload = {};

            var sourceNodeIds = [];
            for (var i = 0; i < sourceNodes.length; i++)
            {
                var sourceNodeId = this.acquireId(sourceNodes[i]);
                sourceNodeIds.push(sourceNodeId);
            }
            payload.sourceNodeIds = sourceNodeIds;

            payload.targetNodeId = this.acquireId(targetNode);

            if (targetPath)
            {
                payload.targetPath = targetPath;
            }

            return this.post("/repositories/" + repositoryId + "/branches/" + branchId + "/nodes/move/start", qs, payload, callback);
        }
        */

        /**
         * @param repository
         * @param branch
         * @param node
         * @param config { "leafPath": "<leafPath>", "basePath": "<basePath>", "containers": true, "depth": integer, "properties": true|false, "query": {}, "search": {} }
         * @returns {*}
         */
        nodeTree(repository, branch, node, config)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var nodeId = this.acquireId(node);
            var callback = this.extractOptionalCallback(arguments);

            var qs = {};

            if (!config)
            {
                config = {};
            }

            // "leaf"
            if (config.leafPath)
            {
                qs["leaf"] = config.leafPath;
            }
            else if (config.leaf)
            {
                qs["leaf"] = config.leaf;
            }

            // "base"
            if (config.basePath)
            {
                qs["base"] = config.basePath;
            }
            else if (config.base)
            {
                qs["base"] = config.base;
            }

            // "containers"
            if (config.containers)
            {
                qs["containers"] = true;
            }

            // "properties"
            if (config.properties)
            {
                qs["properties"] = true;
            }

            // "object"
            if (config.object)
            {
                qs["object"] = true;
            }

            // "depth"
            qs.depth = 1;
            if (config.depth)
            {
                qs["depth"] = config.depth;
            }

            // payload
            var payload = {};
            if (config.query) {
                payload.query = config.query;
            }

            if(config.search) {
                payload.search = config.search;
            }

            return this.post("/repositories/" + repositoryId + "/branches/" + branchId + "/nodes/" + nodeId + "/tree", qs, payload, callback);
        };

        /**
         * Resolves the path for the node relative to the root directory.
         *
         * @param repository
         * @param branch
         * @param node
         * @returns {*}
         */
        async resolveNodePath(repository, branch, node)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var nodeId = this.acquireId(node);
            var callback = this.extractOptionalCallback(arguments);

            var qs = {};

            var promise = this.get("/repositories/" + repositoryId + "/branches/" + branchId + "/nodes/" + nodeId + "/path", qs).then(function(result) {
                return result.path;
            });

            return this.handleCallback(promise, callback);
        };

        /**
         * Resolves all of the paths for the node.
         * Hands back a map keyed by root identifier.
         *
         * @param repository
         * @param branch
         * @param node
         * @returns {*}
         */
        async resolveNodePaths(repository, branch, node)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var nodeId = this.acquireId(node);
            var callback = this.extractOptionalCallback(arguments);

            var promise = this.get("/repositories/" + repositoryId + "/branches/" + branchId + "/nodes/" + nodeId + "/paths", {}).then(function(result) {
                return result.paths;
            });

            return this.handleCallback(promise, callback);
        };

        /**
         * Moves a list of nodes to the container targetNodeId.
         *
         * @param repository
         * @param branch
         * @param sourceNodeIds
         * @param targetNodeId id of target folder, default is "root" for top folder
         * @param targetPath optional relative path to apply to targetNodeId for determining move target
         * @returns {*}
         */
        async moveNodes(repository, branch, sourceNodeIds, targetNodeId, targetPath)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var callback = this.extractOptionalCallback(arguments);

            if (!targetNodeId) targetNodeId = "root"

            var payload = {};
            if (targetPath && !Helper.isFunction(targetPath))
            {
                payload.targetPath = targetPath;
            }

            payload.sourceNodeIds = sourceNodeIds;
            payload.targetNodeId = targetNodeId;

            var result = await this.post(`/repositories/${repositoryId}/branches/${branchId}/movenodes`, {}, payload, callback);
            return;
        }
        
        /**
         * Traverses around the node and returns any nodes found to be connected on the graph.
         *
         * Example config:
         *
         * {
         *    "associations": {
         *       "a:child": "MUTUAL",
         *       "a:knows": "INCOMING",
         *       "a:related": "OUTGOING"
         *    },
         *    "depth": 1,
         *    "types": [ "custom:type1", "custom:type2" ]
         * }
         *
         * @param repository
         * @param branch
         * @param node
         * @param config
         * @returns {*}
         */
        traverseNode(repository, branch, node, config) {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var nodeId = this.acquireId(node);
            var callback = this.extractOptionalCallback(arguments);

            return this.post("/repositories/" + repositoryId + "/branches/" + branchId + "/nodes/" + nodeId + "/traverse", {}, {traverse: config}, callback);
        };

        uploadAttachment(repository, branch, node, attachmentId, file, mimeType, filename) {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var nodeId = this.acquireId(node);
            var callback = this.extractOptionalCallback(arguments);

            if (!attachmentId) {
                attachmentId = "default";
            }

            var uri = "/repositories/" + repositoryId + "/branches/" + branchId + "/nodes/" + nodeId + "/attachments/" + attachmentId;

            if (!filename)
            {
                filename = attachmentId;
            }

            var formData = new FormData();
            formData.append(attachmentId, file, {contentType: mimeType, filename: filename});

            return this.multipartPost(uri, null, formData, callback);
        };

        downloadAttachment(repository, branch, node, attachmentId) {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var nodeId = this.acquireId(node);
            var callback = this.extractOptionalCallback(arguments);

            if (!attachmentId) {
                attachmentId = "default";
            }

            return this.download("/repositories/" + repositoryId + "/branches/" + branchId + "/nodes/" + nodeId + "/attachments/" + attachmentId, {}, callback);
        };

        listAttachments(repository, branch, node) {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var nodeId = this.acquireId(node);
            var callback = this.extractOptionalCallback(arguments);

            return this.get("/repositories/" + repositoryId + "/branches/" + branchId + "/nodes/" + nodeId + "/attachments", {}, callback);
        };

        deleteAttachment(repository, branch, node, attachmentId) {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var nodeId = this.acquireId(node);
            var callback = this.extractOptionalCallback(arguments);

            if (!attachmentId)
            {
                attachmentId = "default";
            }

            return this.del("/repositories/" + repositoryId + "/branches/" + branchId + "/nodes/" + nodeId + "/attachments/" + attachmentId, {}, callback);
        }

        /**
         * Transforms an attachment, storing the result as another attachment on the same node.
         *
         * The server also keeps a backup copy of the source attachment on the node, as "_original_<attachmentId>".
         *
         * The trailing optional arguments may be left off, in which case the callback (if any) can be passed in
         * their place.
         *
         * @example
         * // await
         * await session.transformAttachment(repository, branch, node, "original", "thumbnail", "image/png", true, {
         *     "width": 110,
         *     "height": 27
         * });
         *
         * @example
         * // callback, with overwrite and config left off
         * session.transformAttachment(repository, branch, node, "original", "copy", "image/jpeg", function(err, result) {
         *     // ...
         * });
         *
         * @param {Object|String} repository the repository (or its ID)
         * @param {Object|String} branch the branch (or its ID)
         * @param {Object|String} node the node (or its ID)
         * @param {String} [attachmentId="default"] the ID of the source attachment (pass null for the default)
         * @param {String} targetAttachmentId the attachment ID into which the transformed result should be stored
         * @param {String} targetMimeType the mimetype for the generated target attachment
         * @param {Boolean} [overwrite=false] whether to overwrite the target attachment.  If false and the target already exists, the call fails.
         * @param {Object} [config] the transformation config
         * @param {Number} [config.width] width of the result, in pixels
         * @param {Number} [config.height] height of the result, in pixels
         * @param {Object} [config.crop] region to crop to, in pixels
         * @param {Number} config.crop.x
         * @param {Number} config.crop.y
         * @param {Number} config.crop.width
         * @param {Number} config.crop.height
         * @param {Object} [config.scale] scale factors, where 1.0 leaves the size unchanged
         * @param {Number} config.scale.x
         * @param {Number} config.scale.y
         * @param {Number} [config.rotate] angle to rotate by, in degrees
         * @param {Function} [callback] called with (err, result)
         *
         * @returns {Promise<Object>} the server response
         */
        transformAttachment(repository, branch, node, attachmentId, targetAttachmentId, targetMimeType, overwrite, config) {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var nodeId = this.acquireId(node);
            var callback = this.extractOptionalCallback(arguments);

            if (!attachmentId) {
                attachmentId = "default";
            }

            // the callback may have landed in an omitted optional argument
            if (typeof(overwrite) === "function") {
                overwrite = false;
            }
            if (typeof(config) === "function") {
                config = null;
            }

            var qs = {};
            qs.attachmentId = targetAttachmentId;
            qs.mimetype = targetMimeType;
            qs.overwrite = overwrite ? true : false;

            return this.post("/repositories/" + repositoryId + "/branches/" + branchId + "/nodes/" + nodeId + "/attachments/" + attachmentId + "/transform", qs, config || {}, callback);
        }

        listVersions(repository, branch, node, options, pagination, callback) {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var nodeId = this.acquireId(node);
            var callback = this.extractOptionalCallback(arguments);

            var uri = "/repositories/" + repositoryId + "/branches/" + branchId + "/nodes/" + nodeId + "/versions";
            var qs = {}

            if (options)
            {
                qs = options
            }

            if (pagination)
            {
                qs = {
                    ...qs,
                    ...pagination
                }
            }

            return this.get(uri, qs, callback);
        }

        readVersion(repository, branch, node, changesetId, options, callback) {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var nodeId = this.acquireId(node);
            var callback = this.extractOptionalCallback(arguments);

            var uri = "/repositories/" + repositoryId + "/branches/" + branchId + "/nodes/" + nodeId + "/versions/" + changesetId;
            var qs = {}

            if (options)
            {
                qs = options
            }
            
            return this.get(uri, qs, callback);
        }

        restoreVersion(repository, branch, node, changesetId, callback) {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var nodeId = this.acquireId(node);
            var callback = this.extractOptionalCallback(arguments);

            var uri = "/repositories/" + repositoryId + "/branches/" + branchId + "/nodes/" + nodeId + "/versions/" + changesetId + "/restore";

            return this.post(uri, {}, {}, callback);
        }

        startCopyNodes(repository, sourceBranch, targetBranch, nodeIds, config) {
            var repositoryId = this.acquireId(repository);
            var sourceBranchId = this.acquireId(sourceBranch);
            var targetBranchId = this.acquireId(targetBranch);
            var callback = this.extractOptionalCallback(arguments);

            var params = {
                "id": sourceBranchId
            };

            var body = {
                "nodeIds": nodeIds
            };

            if (config) {
                Object.assign(body, config);
            }

            return this.post(`/repositories/${repositoryId}/branches/${targetBranchId}/copyfrom/start`, params, body, callback);
        }

        publishNodes(repository, branch, nodeIds, options)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var callback = this.extractOptionalCallback(arguments);

            var params = {};
            var body = {
                "nodes": nodeIds
            };

            // copy in any options as parameters
            if (options)
            {
                for (var k in options)
                {
                    if (options[k]) {
                        params[k] = options[k];
                    }
                }
            }

            return this.post(`/repositories/${repositoryId}/branches/${branchId}/publish`, params, body, callback);
        }

        unpublishNodes(repository, branch, nodeIds)
        {
            var repositoryId = this.acquireId(repository);
            var branchId = this.acquireId(branch);
            var callback = this.extractOptionalCallback(arguments);

            var params = {};
            var body = {
                "nodes": nodeIds
            };

            return this.post(`/repositories/${repositoryId}/branches/${branchId}/unpublish`, params, body, callback);
        }

    }

    return NodeSession;
};