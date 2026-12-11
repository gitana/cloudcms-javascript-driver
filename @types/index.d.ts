/// <reference lib="ES2015" />
/// <reference lib="DOM" />
/// <reference types="node" />

// Driver 

export declare type EngineType = "axios" | "fetch";

export declare interface EngineOptions {

}

export declare interface AxiosOptions extends EngineOptions {

}

export declare interface FetchOptions extends EngineOptions {
    fetch?: Function
}

/** Sets the session class that `connect()` creates, for example a custom session that adds methods. */
export declare function session(sessionClass: ObjectConstructor): void
/** Sets the HTTP engine that `connect()` uses: `"axios"` (the default) or `"fetch"`. */
export declare function engine(engineClass: EngineType, engineOptions: EngineOptions): void
/** Sets the storage class that sessions use for cached state, such as tokens. Defaults to in-memory storage. */
export declare function storage(storageClass: ObjectConstructor): void
/**
 * Connects to Cloud CMS and returns a session.
 *
 * Without a config, reads `gitana.json` from the current working directory.
 *
 * Every session method can be used with `await`, promises or callbacks. A callback is always the last argument,
 * and any optional arguments before it can be left off.
 *
 * @param connectConfig optional; your API keys and the server's `baseURL`
 * @param callback optional; called with (err, session) instead of using the returned promise
 *
 * @example
 * const session = await CloudCMS.connect();
 * const repository = await session.readRepository("myRepositoryId");
 */
export declare function connect(connectConfig?: GitanaConfig, callback?: ResultCb<DefaultSession>): Promise<DefaultSession>
export declare function connect(callback?: ResultCb<DefaultSession>): Promise<DefaultSession>
export declare function connect<T extends Session>(connectConfig: GitanaConfig, callback?: ResultCb<T>): Promise<T>
export declare function connect<T extends Session>(callback?: ResultCb<T>): Promise<T>


export declare interface params {
    [key: string]: string
}

/** A Node-style callback: `err` is set if the call failed; otherwise `result` holds what the promise would resolve with. */
export declare type ResultCb<T=Object> = (err: Error, result: T) => void

/** Connection settings, as found in `gitana.json`. */
export declare interface GitanaConfig {
    /** The API client's key. */
    clientKey?: string
    /** The API client's secret. */
    clientSecret?: string
    /** The username of the authentication grant. */
    username?: string
    /** The password of the authentication grant. */
    password?: string
    /** The API server's URL, for example `https://api.cloudcms.com`. */
    baseURL?: string
    /** The application ID. Needed by `UtilitySession` and page tracking. */
    application?: string
}

export declare interface Engine {
    get(url: string, qs?: params, callback?: ResultCb): Promise<Object>
    post(url: string, qs?: params, payload?: Object, callback?: ResultCb): Promise<Object>
    put(url: string, qs?: params, payload?: Object, callback?: ResultCb): Promise<Object>
    del(url: string, qs?: params, callback?: ResultCb): Promise<Object>
    multipartPost(url: string, qs?: params, formData?: Object, callback?: ResultCb): Promise<Object>
    download(url: string, qs?: params, callback?: ResultCb): Promise<Object>
    
    reauthenticate(reauthenticateFn: Function): void
    disconnect(callback: (err: string) => void): void
}

// Data objects

/** A page of results from a list or query. */
export declare interface Rows<T> {
    /** How many rows are in this page. */
    size: Number
    /** How many rows match in total, across all pages. */
    total_rows: Number
    /** The index of this page's first row among all matches. */
    offset: Number
    /** The results. */
    rows: Array<T>
}

/** Which page of results to return, and in what order. */
export declare interface Pagination {
    /** How many matches to skip. */
    skip?: Number,
    /** The most rows to return. */
    limit?: Number,
    /** The sort order, for example `{ "title": 1 }` for ascending or `{ "title": -1 }` for descending. */
    sort?: Object,
    /** Only for `queryNodes()`: the properties to return, for example `{ "title": 1 }`. */
    fields?: Object,
    options?: Object,
    from?: string
}

/** Anything with an ID. Methods that take an object "or its ID" accept either a `TypedID` or the ID string. */
export declare interface TypedID {
    _doc: string
    [key: string]: any
}

export declare interface PlatformObject extends TypedID {
    platformId: string
}

export declare interface RepositoryObject extends PlatformObject {
    repositoryId: string
}

export default interface Changeset extends RepositoryObject {
    revision: string
    branch: string
    active: boolean
    parents: string[]
    summary?: string
    tags?: string[]
}

export declare interface GraphQLResult {
    data?: Object
    errors?: Array<Object>
}

export declare interface Attachment {
    length: number
    contentType: string
    filename: string
    objectId: string
}

/** Describes how to transform an attachment. */
export declare interface AttachmentTransformConfig {
    /** Width of the result, in pixels. */
    width?: number
    /** Height of the result, in pixels. */
    height?: number
    /** Region to crop to, in pixels. */
    crop?: {
        x: number
        y: number
        width: number
        height: number
    }
    /** Scale factors, where 1.0 leaves the size unchanged. */
    scale?: {
        x: number
        y: number
    }
    /** Angle to rotate by, in degrees. */
    rotate?: number
}

export declare interface TraversalResult {
    node: string
    config: Object
    node_count: Number
    nodes: {[id: string]: Node}
    associations: {[id: string]: Association}
}

export declare interface TreeConfig {
    leafPath?: string
    basePath?: string
    containers?: boolean
    depth?: Number
    properties?: boolean
    query?: Object
    search?: Object
}

export declare interface TreeElement {
    id: string
    repositoryId: string
    branchId: string
    rootNodeId: string

    // container
    container?: boolean
    children?: Array<TreeElement>
    childCount?: Number
    childContainerCount?: Number

    // file info
    filename: string
    label: string
    path: string

    description?: string
    typeQName?: string
    qname?: string
    properties?: Object
    _object?: Object
}


export declare interface NodeVersionOptions {
    excludeSystem?: boolean
    diff?: boolean
}

/** The job that a `start...` method started. Pass it to `waitForJobCompletion()` to wait for the job to finish. */
export declare interface StartJobResult {
    _doc: string
}

export declare type JobState = "NONE" | "WAITING" | "RUNNING" | "FINISHED" | "ERROR" | "PAUSED" | "AWAITING"

export declare interface Job extends TypedID {
    state: JobState
    type: string
}

// Archives

export declare interface Archive extends TypedID {
    type: string
    group: string
    artifact: string
    version: string
    contentType: string
    length: Number

    published?: boolean
}

export declare interface UploadArchiveOptions {
    group?: string
    artifact?: string
    version?: string
    type?: string
    title?: string
    description?: string
    published?: boolean
}

export declare interface TransferImportOpts {
    group: string
    artifact: string
    version: string
    vault?: string
}

export declare interface TransferExportOpts {
    group: string
    artifact: string
    version: string
    vault?: string
    title?: string
    description?: string
    published?: boolean
}

export declare interface TransferExportConfiguration {
    startDate?: Number
    endDate?: Number
    startChangeset?: string
    endChangeset?: string
    tipChangesetOnly?: boolean
    selectedBranchIds?: Array<string>
    includeACLs?: boolean
    includeTeams?: boolean
    includeTeamMembers?: boolean
    includeRoles?: boolean
    includeActivities?: boolean
    includeBinaries?: boolean
    includeAttachments?: boolean
    artifactParts?: Array<string>
    artifactIncludes?: Array<string>
    forceIncludes?: boolean
    contentIncludeFolders?: boolean
    contentIncludeRelators?: boolean
    contentIncludeRelatingAssociations?: boolean
    branchIncludeArchives?: boolean
    branchIncludeSnapshots?: boolean

    [key: string]: any
}

export declare interface TransferImportConfiguration {
    includeACLs?: boolean
    includeTeams?: boolean
    includeTeamMembers?: boolean
    includeRoles?: boolean
    includeActivities?: boolean
    includeBinaries?: boolean
    includeAttachments?: boolean
    strategy?: string
    substitutions?: params
    childrenOnly?: boolean
    includeSourceIds?: Array<string>
    properties?: Object
    dryRun?: boolean
    copyOnExisting?: boolean
    requireAllIncludes?: boolean
    autoCleanup?: boolean
    autoPublish?: boolean
    allowWriteToFrozenBranches?: boolean
    copyBinaries?: boolean
    copyAttachments?: boolean

    [key: string]: any
}

export declare interface PageRendition {
    path: string
    html: string
    title?: string
}

export declare interface Principal extends TypedID {
    name: string
    type: string
}

export declare interface DataStore extends PlatformObject {

}

export declare interface Stack extends PlatformObject {
    // readDataStore(key: string, callback?: ResultCb<DataStore>): Promise<DataStore>
    // listDataStores(callback?: ResultCb<Rows<TypedID>>): Promise<Rows<TypedID>>
    // queryDataStores(query: Object, pagination?: Pagination, callback?: ResultCb<Rows<TypedID>>): Promise<Rows<TypedID>>
    // findDataStoreStack(dataStoreType: string, callback?: ResultCb<PlatformObject>): Promise<PlatformObject>
    // assignDataStore(dataStore: string|DataStore, key: string, callback?: ResultCb<void>): Promise<void>
    // unassignDataStore(key: string, callback?: ResultCb<void>): Promise<void>
}

export declare interface Repository extends DataStore {
    // queryBranches(query?: Object, pagination?: Pagination, callback?: ResultCb<Rows<RepositoryObject>>): Promise<Rows<Branch>>
    // readBranch(branch: TypedID|string, callback?: ResultCb<Branch>): Promise<Branch>
    // createBranch(branch: TypedID|string, changesetId?: string, obj?: Object, callback?: ResultCb<Branch>): Promise<Branch>
    // listBranches(callback?: ResultCb<Rows<Branch>>): Promise<Rows<Branch>>
}

export declare interface Application extends DataStore {
    
}

export declare interface Domain extends DataStore {
    // readPrincipal(principalId: string, callback?: ResultCb<Principal>): Promise<Principal>
    // queryPrincipals(query: Object, pagination?: Pagination, callback?: ResultCb<Rows<Principal>>): Promise<Rows<Principal>>
}

export declare interface Agent extends PlatformObject
{
}

export declare interface AgentSession extends PlatformObject
{
}

export declare interface AgentMessage extends PlatformObject
{
}

export declare interface Branch extends RepositoryObject {
    root: string
    tip: string
    snapshot: boolean
    archived: boolean
    type: string

    title?: string
    alias?: string
    readonly?: boolean
    frozen?: false

    // readNode(nodeId: string, path?: string, callback?: ResultCb<Node>): Promise<Node>
    // queryNodes(query: Object, pagination?: Pagination, callback?: ResultCb<Rows<Node>>): Promise<Rows<Node>>
    // queryOneNode(query: Object, pagination?: Pagination, callback?: ResultCb<Rows<Node>>): Promise<Node>
    // searchNodes(search: Object|string, pagination?: Pagination, callback?: ResultCb<Rows<Node>>): Promise<Rows<Node>>
    // findNodes(config: Object, pagination?: Pagination, callback?: ResultCb<Rows<Node>>): Promise<Rows<Node>>
    // createNode(obj?: Object, options?: Object, callback?: ResultCb<Node>): Promise<Node>
    // deleteNodes(nodes: string|Array<string>|Array<TypedID>, callback?: ResultCb<void>): Promise<void>

    // graphqlQuery(query: string, operationName?: string, variables?: Object, callback?: ResultCb<GraphQLResult>): Promise<GraphQLResult>
    // graphqlSchema(callback?: ResultCb<string>): Promise<string>

    // deleteBranch(callback?: ResultCb<void>): Promise<void>
    // updateBranch(obj: Object, callback?: ResultCb<Branch>): Promise<Branch>
    // resetBranch(changeset: string|TypedID, callback?: ResultCb<StartJobResult>): Promise<StartJobResult>

    // trackPage(page: PageRendition): void
}

export declare interface Node extends TypedID {
    _qname: string
    _type: string

    // queryNodeRelatives(associationTypeQName: string, associationDirection: string, query?: Object, pagination?: Pagination, callback?: ResultCb<Rows<Node>>): Promise<Rows<Node>>
    // queryNodeChildren(query: Object, pagination?: Pagination, callback?: ResultCb<Rows<Node>>): Promise<Rows<Node>>
    // listNodeAssociations(associationType?: string, associationDirection?: string, pagination?: Pagination, callback?: ResultCb<Rows<Association>>): Promise<Rows<Association>>
    // listOutgoingAssociations(associationType?: string, pagination?: Pagination, callback?: ResultCb<Rows<Association>>): Promise<Rows<Association>>
    // listIncomingAssociations(associationType?: string, pagination?: Pagination, callback?: ResultCb<Rows<Association>>): Promise<Rows<Association>>
    // associate(otherNode: TypedID|string, associationType?: string, associationDirectionality?: string, callback?: ResultCb<Association>): Promise<Association>
    // unassociate(otherNode: TypedID|string, associationType?: string, associationDirectionality?: string, callback?: ResultCb<void>): Promise<void>
    // associateChild(childNode: TypedID|string, callback?: ResultCb<Association>): Promise<Association>
    // unassociateChild(childNode: TypedID|string, callback?: ResultCb<void>): Promise<void>
    // deleteNode(callback?: ResultCb<void>): Promise<void>
    // updateNode(callback?: ResultCb<Node>): Promise<Node>
    // patchNode(patchObject: Object, callback?: ResultCb<Node>): Promise<Node>
    // addNodeFeature(featureId: string, config?: Object, callback?: ResultCb<void>): Promise<void>
    // removeNodeFeature(featureId: string, callback?: ResultCb<void>): Promise<void>
    // refreshNode(callback?: ResultCb<void>): Promise<void>
    // changeNodeQName(newQName: string, callback?: ResultCb<Object>): Promise<Object>
    // nodeTree(config?: TreeConfig, callback?: ResultCb<TreeElement>): Promise<TreeElement>
    // resolveNodePath(callback?: ResultCb<{path: string}>): Promise<{path: string}>
    // resolveNodePaths(callback?: ResultCb<{[id: string]: string}>): Promise<{[id: string]: string}>
    // traverseNode(config: Object, callback?: ResultCb<TraversalResult>): Promise<TraversalResult>
    // uploadAttachment(attachmentId: string, file: File, mimeType: string, filename?: string, callback?: ResultCb<void>): Promise<void>
    // downloadAttachment(attachmentId: string, callback?: ResultCb<NodeJS.ReadStream>): Promise<NodeJS.ReadStream>
    // listAttachments(callback?: ResultCb<Rows<Attachment>>): Promise<Rows<Attachment>>
    // deleteAttachment(attachmentId?: string, callback?: ResultCb<void>): Promise<void>
    // transformAttachment(attachmentId: string, targetAttachmentId: string, targetMimeType: string, overwrite?: boolean, config?: AttachmentTransformConfig, callback?: ResultCb<Object>): Promise<Object>
    // listVersions(options?: NodeVersionOptions, pagination?: Pagination, callback?: ResultCb<Rows<Node>>): Promise<Rows<Node>>
    // readVersion(changesetId: string, options?: NodeVersionOptions, callback?: ResultCb<Node>): Promise<Node>
    // restoreVersion(changesetId: string, callback?: ResultCb<Node>): Promise<Node>
}

export declare interface Association extends Node {
    source: string
    source_type: string
    target: string, 
    target_type: string
    directionality: "DIRECTED" | "UNDIRECTED"
}


export declare interface ChangesetHistoryConfig {
    root?: string,
    tip?: string,
    include_root?: boolean,
    view?: string
}

export declare interface DownloadJobOptions {
    a?: boolean,
    filename?: string
}

export type BranchChangesView = "editorial" | "editorial-pull" | undefined;

export declare interface BranchChangesOptions {
    view?: BranchChangesView,
    filter?: string,
    source?: boolean,
    target?: boolean,
    force?: boolean,
}

export declare interface SyncNodesConfig {
    includeAllAssociations?: boolean,
    includeRelators?: boolean,
    forceDelete?: boolean,
    allowWriteToFrozenBranches?: boolean,
    optionalAssociationsMaxDepth?: number,
    excludeAssociationTypes?: boolean,
}


// Sessions

export declare interface Session {
    config: GitanaConfig
    engine: Engine

    /**
     * Waits for the given number of milliseconds.
     *
     * @param ms how long to wait, in milliseconds
     * @param callback optional; called with no arguments once the time has passed
     */
    sleep(ms: Number, callback?: ResultCb<void>): Promise<void>
    /**
     * Serializes an object to JSON.
     *
     * @param obj the object to serialize
     * @param pretty whether to indent the output
     */
    stringify(obj: Object, pretty: boolean): string
    /**
     * Parses a JSON string.
     *
     * @param text the JSON to parse
     */
    parse(text: string): Object
    /**
     * Uses the refresh token to get a new access token for this session.
     *
     * @param callback optional; called with an error, if any
     */
    refresh(callback?: (err: Error) => void): Promise<void>
    /**
     * Disconnects the session, discarding its credentials.
     *
     * @param callback optional; called with an error, if any
     */
    disconnect(callback?: (err: Error) => void): Promise<void>
    /**
     * Sets the function to call when the refresh token has expired and the session can't refresh its access token.
     * The function is called with a callback, `function(err, newSession)`, and should connect again and hand back the new session. Its credentials replace this session's, and the failed request is retried.
     * Without one, requests fail with `Refresh key expired` once the refresh token expires.
     *
     * @param reauthenticateFn the function to call
     */
    reauthenticate(reauthenticateFn: Function): void
    /**
     * Sends subsequent requests with the given band, using the `x-cloudcms-band-id` header.
     *
     * @param bandId the band ID
     */
    useBand(bandId: string): void
}

export declare interface ApplicationSession extends Session {
    /**
     * Reads an application. Resolves with `null` if it doesn't exist.
     *
     * @param application the application, or its ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    readApplication(application: (TypedID | string), callback?: ResultCb<Application>): Promise<Application>
}

export declare interface RepositorySession extends Session {
    /**
     * Builds a reference to a repository, in the form `repository://<platformId>/<repositoryId>`.
     *
     * References identify things in calls such as `importArchive()`.
     *
     * @param repository the repository, or its ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    buildRepositoryReference(repository: TypedID|string, callback?: ResultCb<string>): Promise<string>
    /**
     * Creates a repository.
     *
     * @param obj optional; properties for the new repository
     * @param callback optional; called with (err, result) instead of using the returned promise
     * @returns the new repository
     */
    createRepository(obj?: Object, callback?: ResultCb<Repository>): Promise<Repository>
    /**
     * Queries for repositories.
     *
     * @param query a MongoDB-style query, for example `{ "_type": "custom:article" }`
     * @param pagination optional; `skip`, `limit` and `sort`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    queryRepositories(query?: Object, pagination?: Pagination, callback?: ResultCb<Rows<Repository>>): Promise<Rows<Repository>>
    /**
     * Reads a repository. Resolves with `null` if it doesn't exist.
     *
     * @param repository the repository, or its ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    readRepository(repository: TypedID|string, callback?: ResultCb<Repository>): Promise<Repository>
    /**
     * Updates a repository, replacing its properties with `obj`.
     *
     * @param repository the repository, or its ID
     * @param obj the repository's new properties
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    updateRepository(repository: TypedID|string, obj: Object, callback?: ResultCb<Repository>): Promise<Repository>
}

export declare interface BranchSession extends Session {
    /**
     * Builds a reference to a branch, in the form `branch://<platformId>/<repositoryId>/<branchId>`.
     * References identify things in calls such as `exportArchive()` and `importArchive()`.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    buildBranchReference(repository: TypedID|string, branch: TypedID|string, callback?: ResultCb<string>): Promise<string>
    /**
     * Queries for branches in a repository.
     *
     * @param repository the repository, or its ID
     * @param query a MongoDB-style query, for example `{ "_type": "custom:article" }`
     * @param pagination optional; `skip`, `limit` and `sort`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    queryBranches(repository: TypedID|string, query?: Object, pagination?: Pagination, callback?: ResultCb<Rows<RepositoryObject>>): Promise<Rows<Branch>>
    /**
     * Reads a branch. Resolves with `null` if it doesn't exist.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID (for example `"master"`)
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    readBranch(repository: TypedID|string, branch: TypedID|string, callback?: ResultCb<Branch>): Promise<Branch>
    /**
     * Creates a branch from a changeset of an existing branch.
     *
     * @param repository the repository, or its ID
     * @param branch the existing branch to branch from, or its ID
     * @param changesetId the changeset to branch from, usually the parent branch's `tip`
     * @param obj optional; properties for the new branch, such as `title`
     * @param callback optional; called with (err, result) instead of using the returned promise
     * @returns the new branch
     */
    createBranch(repository: TypedID|string, branch: TypedID|string, changesetId?: string, obj?: Object, callback?: ResultCb<Branch>): Promise<Branch>
    /**
     * Lists the branches in a repository.
     *
     * @param repository the repository, or its ID
     * @param pagination optional; `skip`, `limit` and `sort`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    listBranches(repository: TypedID|string, pagination?: Pagination, callback?: ResultCb<Rows<Branch>>): Promise<Rows<Branch>>
    /**
     * Deletes a branch.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    deleteBranch(repository: TypedID|string, branch: TypedID|string, callback?: ResultCb<void>): Promise<void>
    /**
     * Updates a branch, replacing its properties with `obj`.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param obj the branch's new properties
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    updateBranch(repository: TypedID|string, branch: TypedID|string, obj: Object, callback?: ResultCb<Branch>): Promise<Branch>
    /**
     * Starts a job that resets a branch to an earlier changeset. The branch head moves back to that changeset and the changesets after it are deleted.
     * The changeset must be on the branch.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param changeset the changeset to reset to, or its ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     * @returns the started job, whose `_doc` is the job ID. Pass it to `waitForJobCompletion()` to wait for the result.
     */
    resetBranch(repository: TypedID|string, branch: TypedID|string, changeset: string|TypedID, callback?: ResultCb<StartJobResult>): Promise<StartJobResult>
    /**
     * Starts a job that computes the changeset history of a branch.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param config optional; `root` and `tip` changesets to limit the history to, `include_root`, and `view`
     * @returns the started job, whose `_doc` is the job ID. Pass it to `waitForJobCompletion()` to wait for the result.
     */
    startChangesetHistory(repository: TypedID|string, branch: TypedID|string, config?: ChangesetHistoryConfig): Promise<StartJobResult>
    /**
     * Starts a job that computes the differences between two branches: what `sourceBranch` has that `targetBranch` doesn't.
     * The result is cached on the server. Use `invalidateBranchChanges()` to clear it.
     *
     * @param repository the repository, or its ID
     * @param sourceBranch the branch with the changes, or its ID
     * @param targetBranch the branch to compare against, or its ID
     * @param pagination optional; `limit` defaults to returning every change
     * @param opts optional; `view`, `filter`, `source`, `target` and `force`
     * @param callback optional; called with (err, result) instead of using the returned promise
     * @returns the started job, whose `_doc` is the job ID. Pass it to `waitForJobCompletion()` to wait for the result.
     */
    startBranchChanges(repository: TypedID|string, sourceBranch: TypedID|string, targetBranch: TypedID|string, pagination?: Pagination, opts?: BranchChangesOptions, callback?: ResultCb<StartJobResult>): Promise<StartJobResult>
    /**
     * Clears the server's cached branch changes for a branch, so that the next `startBranchChanges()` recomputes them.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    invalidateBranchChanges(repository: TypedID|string, branch: TypedID|string, callback?: ResultCb<void>): Promise<void>
    /**
     * Downloads the differences between two branches as a file.
     *
     * @param repository the repository, or its ID
     * @param sourceBranch the branch with the changes, or its ID
     * @param targetBranch the branch to compare against, or its ID
     * @param view optional; `"editorial"` or `"editorial-pull"`
     * @param callback optional; called with (err, result) instead of using the returned promise
     * @returns a readable stream of the file
     */
    exportBranchChanges(repository: TypedID|string, sourceBranch: TypedID|string, targetBranch: TypedID|string, view?: BranchChangesView, callback?: ResultCb<NodeJS.ReadStream>): Promise<NodeJS.ReadStream>
    /**
     * Merges one branch into another, waiting for the merge to finish. For large merges, use `startMergeBranch()` instead.
     *
     * @param repository the repository, or its ID
     * @param sourceBranch the branch to merge from, or its ID
     * @param targetBranch the branch to merge into, or its ID
     * @param options optional; sent to the server as the merge configuration
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    mergeBranch(repository: TypedID|string, sourceBranch: TypedID|string, targetBranch: TypedID|string, options?: Object, callback?: ResultCb<Object>): Promise<Object>
    /**
     * Starts a job that merges one branch into another.
     *
     * @param repository the repository, or its ID
     * @param sourceBranch the branch to merge from, or its ID
     * @param targetBranch the branch to merge into, or its ID
     * @param dryRun optional; if true, reports what the merge would do without changing anything (default false)
     * @param callback optional; called with (err, result) instead of using the returned promise
     * @returns the started job, whose `_doc` is the job ID. Pass it to `waitForJobCompletion()` to wait for the result.
     */
    startMergeBranch(repository: TypedID|string, sourceBranch: TypedID|string, targetBranch: TypedID|string, dryRun?: boolean, callback?: ResultCb<StartJobResult>): Promise<StartJobResult>
}

export declare interface DomainSession extends Session {
    /**
     * Creates a domain, which holds users and groups.
     *
     * @param obj optional; properties for the new domain
     * @param callback optional; called with (err, result) instead of using the returned promise
     * @returns the new domain
     */
    createDomain(obj?: Object, callback?: ResultCb<Domain>): Promise<Domain>
    /**
     * Queries for domains.
     *
     * @param query a MongoDB-style query, for example `{ "_type": "custom:article" }`
     * @param pagination optional; `skip`, `limit` and `sort`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    queryDomains(query?: Object, pagination?: Pagination, callback?: ResultCb<Rows<Domain>>): Promise<Rows<Domain>>
    /**
     * Reads a domain. Resolves with `null` if it doesn't exist.
     *
     * @param domainId the domain ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    readDomain(domainId: string, callback?: ResultCb<Domain>): Promise<Domain>
}

export declare interface GraphQLSession extends Session {
    /**
     * Runs a GraphQL query against a branch.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param query the GraphQL query
     * @param operationName optional; which operation in `query` to run
     * @param variables optional; values for the query's variables
     * @param callback optional; called with (err, result) instead of using the returned promise
     * @returns the GraphQL result, with `data` and any `errors`
     */
    graphqlQuery(repository: TypedID|string, branch: TypedID|string, query: string, operationName?: string, variables?: Object, callback?: ResultCb<GraphQLResult>): Promise<GraphQLResult>
    /**
     * Reads the GraphQL schema for a branch, generated from its content types.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     * @returns the schema, in GraphQL schema language
     */
    graphqlSchema(repository: TypedID|string, branch: TypedID|string, callback?: ResultCb<string>): Promise<string>
}

export declare interface NodeSession extends Session {
    /**
     * Builds a reference to a node on a branch, in the form `node://<platformId>/<repositoryId>/<branchId>/<nodeId>`.
     *
     * References identify things in calls such as `exportArchive()`.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param node the node, or its ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    buildNodeBranchReference(repository: TypedID|string, branch: TypedID|string, node: TypedID|string, callback?: ResultCb<string>): Promise<string>
    /**
     * Builds a reference to a node as it was at a changeset, in the form `node://<platformId>/<repositoryId>/<changesetId>/<nodeId>`.
     *
     * @param repository the repository, or its ID
     * @param changeset the changeset, or its ID
     * @param node the node, or its ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    buildNodeChangesetReference(repository: TypedID|string, changeset: TypedID|string, node: TypedID|string, callback?: ResultCb<string>): Promise<string>
    /**
     * Reads a node. Resolves with `null` if it doesn't exist.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param nodeId the node ID. With `path`, the node that the path starts from (for example `"root"`).
     * @param path optional; a path to the node, relative to `nodeId`, for example `"/folder1/article1"`
     * @param callback optional; called with (err, result) instead of using the returned promise
     *
     * @example
     * const article = await session.readNode(repository, "master", "root", "/articles/hello-world");
     */
    readNode<T = Node>(repository: TypedID|string, branch: TypedID|string, nodeId: string, path?: string, callback?: ResultCb<T & Node>): Promise<T & Node>
    /**
     * Queries for nodes using a MongoDB-style query.
     * For full-text search, use `searchNodes()`. To combine a query, a search and a traversal, use `findNodes()`.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param query a MongoDB-style query, for example `{ "_type": "custom:article" }`
     * @param pagination optional; `skip`, `limit`, `sort`, and `fields` to return only some properties (for example `{ "title": 1 }`)
     * @param callback optional; called with (err, result) instead of using the returned promise
     *
     * @example
     * const result = await session.queryNodes(repository, "master", { "_type": "custom:article" }, { "limit": 10, "sort": { "title": 1 } });
     */
    queryNodes<T = Node>(repository: TypedID|string, branch: TypedID|string, query: Object, pagination?: Pagination, callback?: ResultCb<Rows<T & Node>>): Promise<Rows<T & Node>>
    /**
     * Queries for nodes and returns the first match, or `null` if nothing matches.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param query a MongoDB-style query, for example `{ "_type": "custom:article" }`
     * @param pagination optional; `sort` decides which match is first
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    queryOneNode<T = Node>(repository: TypedID|string, branch: TypedID|string, query: Object, pagination?: Pagination, callback?: ResultCb<T & Node | null>): Promise<T & Node | null>
    /**
     * Runs a full-text search for nodes.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param search the text to search for, or a search object (a string `s` is sent as `{ "search": s }`)
     * @param pagination optional; `skip`, `limit` and `sort`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    searchNodes<T = Node>(repository: TypedID|string, branch: TypedID|string, search: Object|string, pagination?: Pagination, callback?: ResultCb<Rows<T & Node>>): Promise<Rows<T & Node>>
    /**
     * Finds nodes using any combination of a query, a full-text search and a traversal.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param config any of `query`, `search` and `traverse`
     * @param pagination optional; `skip`, `limit` and `sort`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    findNodes<T = Node>(repository: TypedID|string, branch: TypedID|string, config: Object, pagination?: Pagination, callback?: ResultCb<Rows<T & Node>>): Promise<Rows<T & Node>>
    /**
     * Creates a node.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param obj optional; the node's properties, including `_type` (defaults to `n:node`)
     * @param options optional; where to put the node: `parentFolderPath` (or `parentPath`) to create it in a folder, plus `rootNodeId`, `filePath` (or `filepath`), `fileName` (or `filename`) and `associationTypeString`
     * @param callback optional; called with (err, result) instead of using the returned promise
     * @returns the new node's `_doc`
     *
     * @example
     * await session.createNode(repository, "master", { "title": "Hello World" }, { "parentPath": "/articles" });
     */
    createNode(repository: TypedID|string, branch: TypedID|string, obj?: Object, options?: Object, callback?: ResultCb<TypedID>): Promise<TypedID>
    /**
     * Deletes several nodes in one request.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param nodes the nodes, or their IDs
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    deleteNodes(repository: TypedID|string, branch: TypedID|string, nodes: string|Array<string>|Array<TypedID>, callback?: ResultCb<void>): Promise<void>
    /**
     * Updates several nodes in one request, replacing each node's properties.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param nodes the nodes, each including its `_doc`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    updateNodes(repository: TypedID|string, branch: TypedID|string, nodes: Array<TypedID>, callback?: ResultCb<void>): Promise<void>
    /**
     * Creates several nodes in one request.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param nodes the properties for each new node
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    createNodes(repository: TypedID|string, branch: TypedID|string, nodes: Array<Object>, callback?: ResultCb<void>): Promise<void>

    /**
     * Queries for the nodes associated with a node.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param node the node, or its ID
     * @param associationTypeQName the association type, for example `"a:child"`
     * @param associationDirection which associations to follow: `"OUTGOING"` or `"INCOMING"`
     * @param query optional; filters the related nodes
     * @param pagination optional; `skip`, `limit` and `sort`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    queryNodeRelatives<T = Node>(repository: TypedID|string, branch: TypedID|string, node: TypedID|string, associationTypeQName: string, associationDirection: string, query?: Object, pagination?: Pagination, callback?: ResultCb<Rows<T & Node>>): Promise<Rows<T & Node>>
    /**
     * Queries for the children of a folder: the nodes it has an outgoing `a:child` association to.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param node the node, or its ID
     * @param query optional; filters the children
     * @param pagination optional; `skip`, `limit` and `sort`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    queryNodeChildren<T = Node>(repository: TypedID|string, branch: TypedID|string, node: TypedID|string, query: Object, pagination?: Pagination, callback?: ResultCb<Rows<T>>): Promise<Rows<T & Node>>
    /**
     * Lists the associations of a node.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param node the node, or its ID
     * @param associationType optional; only list this type, for example `"a:child"`
     * @param associationDirection optional; `"OUTGOING"` or `"INCOMING"`
     * @param pagination optional; `skip`, `limit` and `sort`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    listNodeAssociations<T = Association>(repository: TypedID|string, branch: TypedID|string, node: TypedID|string, associationType?: string, associationDirection?: string, pagination?: Pagination, callback?: ResultCb<Rows<T & Association>>): Promise<Rows<T & Association>>
    /**
     * Lists the associations from a node to other nodes.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param node the node, or its ID
     * @param associationType optional; only list this type
     * @param pagination optional; `skip`, `limit` and `sort`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    listOutgoingAssociations<T = Association>(repository: TypedID|string, branch: TypedID|string, node: TypedID|string, associationType?: string, pagination?: Pagination, callback?: ResultCb<Rows<T & Association>>): Promise<Rows<T & Association>>
    /**
     * Lists the associations from other nodes to a node.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param node the node, or its ID
     * @param associationType optional; only list this type
     * @param pagination optional; `skip`, `limit` and `sort`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    listIncomingAssociations<T = Association>(repository: TypedID|string, branch: TypedID|string, node: TypedID|string, associationType?: string, pagination?: Pagination, callback?: ResultCb<Rows<T & Association>>): Promise<Rows<T> & Association>
    /**
     * Creates an association from a node to another node.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param node the source node, or its ID
     * @param otherNode the target node, or its ID
     * @param associationType optional; the association type, for example `"a:linked"`
     * @param associationDirectionality optional; `"DIRECTED"` or `"UNDIRECTED"`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    associate<T = Association>(repository: TypedID|string, branch: TypedID|string, node: TypedID|string, otherNode: TypedID|string, associationType?: string, associationDirectionality?: string, callback?: ResultCb<T & Association>): Promise<T & Association>
    /**
     * Removes an association between two nodes.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param node the source node, or its ID
     * @param otherNode the target node, or its ID
     * @param associationType optional; the association type
     * @param associationDirectionality optional; `"DIRECTED"` or `"UNDIRECTED"`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    unassociate(repository: TypedID|string, branch: TypedID|string, node: TypedID|string, otherNode: TypedID|string, associationType?: string, associationDirectionality?: string, callback?: ResultCb<void>): Promise<void>
    /**
     * Makes a node a child of a folder, with a directed `a:child` association.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param node the folder, or its ID
     * @param childNode the child, or its ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    associateChild<T = Association>(repository: TypedID|string, branch: TypedID|string, node: TypedID|string, childNode: TypedID|string, callback?: ResultCb<T & Association>): Promise<T & Association>
    /**
     * Removes a node from a folder.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param node the folder, or its ID
     * @param childNode the child, or its ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    unassociateChild(repository: TypedID|string, branch: TypedID|string, node: TypedID|string, childNode: TypedID|string, callback?: ResultCb<void>): Promise<void>
    /**
     * Deletes a node.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param node the node, or its ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    deleteNode(repository: TypedID|string, branch: TypedID|string, node: TypedID|string, callback?: ResultCb<void>): Promise<void>
    /**
     * Updates a node, replacing its properties with those of `node`. To change only some properties, use `patchNode()`.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param node the node, including its `_doc`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    updateNode<T = Node>(repository: TypedID|string, branch: TypedID|string, node: T & TypedID, callback?: ResultCb<T & Node>): Promise<T & Node>
    /**
     * Changes some of a node's properties using JSON Patch (RFC 6902).
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param node the node, or its ID
     * @param patchArray the patch operations, for example `[{ "op": "replace", "path": "/title", "value": "New title" }]`
     * @param callback optional; called with (err, result) instead of using the returned promise
     * @returns the updated node
     */
    patchNode<T = Node>(repository: TypedID|string, branch: TypedID|string, node: TypedID|string, patchArray: Array<Object>, callback?: ResultCb<T & Node>): Promise<T & Node>
    /**
     * Adds a feature to a node, for example `f:indexable`.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param node the node, or its ID
     * @param featureId the feature's QName
     * @param config optional; the feature's configuration
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    addNodeFeature(repository: TypedID|string, branch: TypedID|string, node: TypedID|string, featureId: string, config?: Object, callback?: ResultCb<void>): Promise<void>
    /**
     * Removes a feature from a node.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param node the node, or its ID
     * @param featureId the feature's QName
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    removeNodeFeature(repository: TypedID|string, branch: TypedID|string, node: TypedID|string, featureId: string, callback?: ResultCb<void>): Promise<void>
    /**
     * Asks the server to refresh a node.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param node the node, or its ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    refreshNode(repository: TypedID|string, branch: TypedID|string, node: TypedID|string, callback?: ResultCb<void>): Promise<void>
    /**
     * Changes a node's QName.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param node the node, or its ID
     * @param newQName the new QName, for example `"custom:article1"`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    changeNodeQName(repository: TypedID|string, branch: TypedID|string, node: TypedID|string, newQName: string, callback?: ResultCb<Object>): Promise<Object>
    /**
     * Changes a node's content type.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param node the node, or its ID
     * @param newTypeQName the new type's QName, for example `"custom:article"`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    changeNodeTypeQName(repository: TypedID|string, branch: TypedID|string, node: TypedID|string, newTypeQName: string, callback?: ResultCb<Object>): Promise<Object>
    /**
     * Reads the folder tree below a node.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param node the node to start from, or its ID (for example `"root"`)
     * @param config optional; `depth` (default 1), `containers` to include only folders, `properties` and `object` to include node properties, `leafPath` and `basePath` to expand the tree along a path, and `query` and `search` to filter it
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    nodeTree(repository: TypedID|string, branch: TypedID|string, node: TypedID|string, config?: TreeConfig, callback?: ResultCb<TreeElement>): Promise<TreeElement>
    /**
     * Finds the path to a node from the root folder, for example `"/folder1/article1"`.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param node the node, or its ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     * @returns the path
     */
    resolveNodePath(repository: TypedID|string, branch: TypedID|string, node: TypedID|string, callback?: ResultCb<{path: string}>): Promise<string>
    /**
     * Finds every path to a node, for nodes in more than one folder or under more than one root.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param node the node, or its ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     * @returns the paths, keyed by root node ID
     */
    resolveNodePaths(repository: TypedID|string, branch: TypedID|string, node: TypedID|string, callback?: ResultCb<{[id: string]: string}>): Promise<{[id: string]: string}>
    /**
     * Moves nodes into a folder.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param sourceNodeIds the IDs of the nodes to move
     * @param targetNodeId optional; the folder to move them to (defaults to `"root"`)
     * @param targetPath optional; a path below `targetNodeId` to move them to
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    moveNodes(repository: TypedID|string, branch: TypedID|string, sourceNodeIds: Array<string>, targetNodeId?: string, targetPath?: string, callback?: ResultCb<Object>): Promise<void>
    /**
     * Follows a node's associations and returns the nodes and associations it reaches.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param node the node to start from, or its ID
     * @param config which associations to follow and how far, for example `{ "associations": { "a:child": "OUTGOING" }, "depth": 2, "types": ["custom:article"] }`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    traverseNode(repository: TypedID|string, branch: TypedID|string, node: TypedID|string, config: Object, callback?: ResultCb<TraversalResult>): Promise<TraversalResult>
    /**
     * Uploads a file as an attachment on a node, replacing any attachment with the same ID.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param node the node, or its ID
     * @param attachmentId the attachment ID (defaults to `"default"`)
     * @param file the file contents, for example a `Buffer` or stream
     * @param mimeType the file's mimetype
     * @param filename optional; the file name to store (defaults to the attachment ID)
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    uploadAttachment(repository: TypedID|string, branch: TypedID|string, node: TypedID|string, attachmentId: string, file: File, mimeType: string, filename?: string, callback?: ResultCb<void>): Promise<void>
    /**
     * Downloads an attachment from a node. Resolves with `null` if it doesn't exist.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param node the node, or its ID
     * @param attachmentId the attachment ID (defaults to `"default"`)
     * @param callback optional; called with (err, result) instead of using the returned promise
     * @returns a readable stream of the attachment
     */
    downloadAttachment(repository: TypedID|string, branch: TypedID|string, node: TypedID|string, attachmentId: string, callback?: ResultCb<NodeJS.ReadStream>): Promise<NodeJS.ReadStream>
    /**
     * Lists the attachments on a node.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param node the node, or its ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    listAttachments(repository: TypedID|string, branch: TypedID|string, node: TypedID|string, callback?: ResultCb<Rows<Attachment>>): Promise<Rows<Attachment>>
    /**
     * Deletes an attachment from a node.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param node the node, or its ID
     * @param attachmentId optional; the attachment ID (defaults to `"default"`)
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    deleteAttachment(repository: TypedID|string, branch: TypedID|string, node: TypedID|string, attachmentId?: string, callback?: ResultCb<void>): Promise<void>
    /**
     * Transforms an attachment, storing the result as another attachment on the same node.
     *
     * The server also keeps a backup copy of the source attachment on the node, as `_original_<attachmentId>`.
     *
     * @param repository the repository (or its ID)
     * @param branch the branch (or its ID)
     * @param node the node (or its ID)
     * @param attachmentId the ID of the source attachment
     * @param targetAttachmentId the attachment ID into which the transformed result should be stored
     * @param targetMimeType the mimetype for the generated target attachment
     * @param overwrite whether to overwrite the target attachment (default false). If false and the target already exists, the call fails.
     * @param config the transformation config
     * @param callback called with the error, if any, and the result
     * @returns the server response
     */
    transformAttachment(repository: TypedID|string, branch: TypedID|string, node: TypedID|string, attachmentId: string, targetAttachmentId: string, targetMimeType: string, overwrite?: boolean, config?: AttachmentTransformConfig, callback?: ResultCb<Object>): Promise<Object>
    /**
     * Lists the versions of a node, one for each changeset that changed it.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param node the node, or its ID
     * @param options optional; `excludeSystem`, and `diff` to include what changed in each version
     * @param pagination optional; `skip`, `limit` and `sort`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    listVersions<T = Node>(repository: TypedID|string, branch: TypedID|string, node: TypedID|string, options?: NodeVersionOptions, pagination?: Pagination, callback?: ResultCb<Rows<T & Node>>): Promise<Rows<T & Node>>
    /**
     * Reads a node as it was at a changeset.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param node the node, or its ID
     * @param changesetId the changeset
     * @param options optional; `excludeSystem` and `diff`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    readVersion<T = Node>(repository: TypedID|string, branch: TypedID|string, node: TypedID|string, changesetId: string, options?: NodeVersionOptions, callback?: ResultCb<T & Node>): Promise<T & Node>
    /**
     * Restores a node to how it was at a changeset.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param node the node, or its ID
     * @param changesetId the changeset to restore
     * @param callback optional; called with (err, result) instead of using the returned promise
     * @returns the restored node
     */
    restoreVersion<T = Node>(repository: TypedID|string, branch: TypedID|string, node: TypedID|string, changesetId: string, callback?: ResultCb<T & Node>): Promise<T & Node>
    /**
     * Publishes nodes.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param nodeIds the IDs of the nodes to publish
     * @param options optional; sent as query parameters
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    publishNodes(repository: TypedID|string, branch: TypedID|string, nodeIds: Array<string>, options?: Object, callback?: ResultCb<Object>): Promise<Object>
    /**
     * Unpublishes nodes.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param nodeIds the IDs of the nodes to unpublish
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    unpublishNodes(repository: TypedID|string, branch: TypedID|string, nodeIds: Array<string>, callback?: ResultCb<Object>): Promise<Object>
    /**
     * Starts a job that copies nodes from one branch into another.
     *
     * @param repository the repository, or its ID
     * @param sourceBranch the branch to copy from, or its ID
     * @param targetBranch the branch to copy into, or its ID
     * @param nodeIds the IDs of the nodes to copy
     * @param config optional; which related nodes and associations to copy as well
     * @param callback optional; called with (err, result) instead of using the returned promise
     * @returns the started job, whose `_doc` is the job ID. Pass it to `waitForJobCompletion()` to wait for the result.
     */
    startCopyNodes(repository: TypedID|string, sourceBranch: TypedID|string, targetBranch: TypedID|string, nodeIds: Array<string>, config?: SyncNodesConfig, callback?: ResultCb<StartJobResult>): Promise<StartJobResult>
}

export declare interface SidekickSession extends Session {
    /**
     * Reads a sidekick agent. Resolves with `null` if it doesn't exist.
     *
     * @param agent the agent, or its ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    readAgent<T = Agent>(agent: TypedID|string, callback?: ResultCb<T & Agent>): Promise<T & Agent>
    /**
     * Queries for sidekick agents.
     *
     * @param query a MongoDB-style query, for example `{ "_type": "custom:article" }`
     * @param pagination optional; `skip`, `limit` and `sort`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    queryAgents<T = Agent>(query: Object, pagination?: Pagination, callback?: ResultCb<Rows<T & Agent>>): Promise<Rows<T & Agent>>
    /**
     * Creates a sidekick agent.
     *
     * @param obj optional; properties for the new agent
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    createAgent(obj?: Object, callback?: ResultCb<Agent>): Promise<Agent>
    /**
     * Deletes a sidekick agent.
     *
     * @param agent the agent, or its ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    deleteAgent(agent: TypedID|string, callback?: ResultCb<void>): Promise<void>
    /**
     * Updates a sidekick agent, replacing its properties with those of `agent`.
     *
     * @param agent the agent, including its `_doc`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    updateAgent(agent: Agent, callback?: ResultCb<void>): Promise<void>

    /**
     * Opens a conversation session with a sidekick agent.
     *
     * @param obj the session's settings
     * @param callback optional; called with (err, result) instead of using the returned promise
     * @returns the new session. Pass it to `startAgentSessionRequest()`.
     */
    openAgentSession(obj: object, callback?: ResultCb<AgentSession>): Promise<AgentSession>
    /**
     * Sends a request to an open agent session.
     *
     * @param agent the agent session, or its ID
     * @param obj the request
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    startAgentSessionRequest(agent: AgentSession, obj: string, callback?: ResultCb<void>): Promise<void>
    /**
     * Reads a message from an agent session.
     *
     * @param agent the agent session, or its ID
     * @param agentMessageId the message ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    readAgentSessionMessage(agent: AgentSession, agentMessageId: string, callback?: ResultCb<AgentMessage>): Promise<AgentMessage>
}

export declare interface PrincipalSession extends Session {
    /**
     * Reads a user or group. Resolves with `null` if it doesn't exist.
     *
     * @param domain the domain, or its ID
     * @param principalId the principal's ID or name
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    readPrincipal(domain: TypedID|string, principalId: string, callback?: ResultCb<Principal>): Promise<Principal>
    /**
     * Queries for users and groups in a domain.
     *
     * @param domain the domain, or its ID
     * @param query a MongoDB-style query, for example `{ "_type": "custom:article" }`
     * @param pagination optional; `skip`, `limit` and `sort`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    queryPrincipals(domain: TypedID|string, query: Object, pagination?: Pagination, callback?: ResultCb<Rows<Principal>>): Promise<Rows<Principal>>
    /**
     * Creates a user or group.
     *
     * @param domain the domain, or its ID
     * @param obj properties for the principal, including `name` and `type` (`"USER"` or `"GROUP"`)
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    createPrincipal(domain: TypedID|string, obj: Object, callback?: ResultCb<Principal>): Promise<Principal>
    /**
     * Updates a user or group, replacing its properties with those of `principal`.
     *
     * @param domain the domain, or its ID
     * @param principal the principal, including its `_doc`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    updatePrincipal(domain: TypedID|string, principal: Principal, callback?: ResultCb<void>): Promise<void>
}

export declare interface ProjectSession extends Session {
    /**
     * Builds a reference to a project, in the form `project://<platformId>/<projectId>`.
     *
     * @param project the project, or its ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    buildProjectReference(project: TypedID|string, callback?: ResultCb<string>): Promise<string>
    /**
     * Reads a project. Resolves with `null` if it doesn't exist.
     *
     * @param project the project, or its ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    readProject(project: TypedID|string, callback?: ResultCb<PlatformObject>): Promise<PlatformObject>
    /**
     * Deletes a project.
     *
     * @param project the project, or its ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    deleteProject(project: TypedID|string, callback?: ResultCb<void>): Promise<void>
    /**
     * Updates a project, replacing its properties with those of `project`.
     *
     * @param project the project, including its `_doc`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    updateProject(project: TypedID, callback?: ResultCb<void>): Promise<void>
    /**
     * Queries for projects.
     *
     * @param query a MongoDB-style query, for example `{ "_type": "custom:article" }`
     * @param pagination optional; `skip`, `limit` and `sort`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    queryProjects(query: Object, pagination?: Pagination, callback?: ResultCb<Rows<PlatformObject>>): Promise<Rows<PlatformObject>>
    /**
     * Starts a job that creates a project.
     *
     * @param obj properties for the new project, such as `title`
     * @param callback optional; called with (err, result) instead of using the returned promise
     * @returns the started job, whose `_doc` is the job ID. Pass it to `waitForJobCompletion()` to wait for the result. When it finishes, the new project's ID is in the job's `_result["created-project-id"]`.
     *
     * @example
     * let job = await session.startCreateProject({ "title": "My Project" });
     * job = await session.waitForJobCompletion(job);
     * const project = await session.readProject(job._result["created-project-id"]);
     */
    startCreateProject(obj: Object, callback?: ResultCb<StartJobResult>):  Promise<StartJobResult>
    /**
     * Lists the types of project that can be created.
     *
     * @param pagination optional; `skip`, `limit` and `sort`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    listProjectTypes(pagination?: Pagination, callback?: ResultCb<Rows<TypedID>>): Promise<Rows<TypedID>>
}

export declare interface StackSession extends Session {
    /**
     * Reads a stack: the set of data stores (repository, domain, application and so on) that belong to a project. Resolves with `null` if it doesn't exist.
     *
     * @param stack the stack, or its ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    readStack(stack: TypedID|string, callback?: ResultCb<PlatformObject>): Promise<PlatformObject>
    /**
     * Reads one of a stack's data stores by its key.
     *
     * @param stack the stack, or its ID
     * @param key the data store's key in the stack, for example `"content"` for the project's repository
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    readDataStore(stack: TypedID|string, key: string, callback?: ResultCb<DataStore>): Promise<DataStore>
    /**
     * Lists a stack's data stores.
     *
     * @param stack the stack, or its ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    listDataStores(stack: TypedID|string, callback?: ResultCb<Rows<TypedID>>): Promise<Rows<TypedID>>
    /**
     * Queries for a stack's data stores.
     *
     * @param stack the stack, or its ID
     * @param query a MongoDB-style query, for example `{ "_type": "custom:article" }`
     * @param pagination optional; `skip`, `limit` and `sort`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    queryDataStores(stack: TypedID|string, query: Object, pagination?: Pagination, callback?: ResultCb<Rows<TypedID>>): Promise<Rows<TypedID>>
    /**
     * Finds the stack that a data store belongs to.
     *
     * @param dataStore the data store, or its ID
     * @param dataStoreType the data store's type, for example `"repository"`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    findDataStoreStack(dataStore: string|DataStore, dataStoreType: string, callback?: ResultCb<PlatformObject>): Promise<PlatformObject>
    /**
     * Adds a data store to a stack.
     *
     * @param stack the stack, or its ID
     * @param dataStore the data store, or its ID
     * @param type the data store's type, for example `"repository"`
     * @param key the key to give it in the stack
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    assignDataStore(stack: TypedID|string, dataStore: string|DataStore, type: string, key: string, callback?: ResultCb<void>): Promise<void>
    /**
     * Removes a data store from a stack.
     *
     * @param stack the stack, or its ID
     * @param key the data store's key in the stack
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    unassignDataStore(stack: TypedID|string, key: string, callback?: ResultCb<void>): Promise<void>
}

export declare interface WorkflowSession extends Session {
    /**
     * Reads a workflow instance. Resolves with `null` if it doesn't exist.
     *
     * @param workflowId the workflow ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    readWorkflow(workflowId: string, callback?: ResultCb<TypedID>): Promise<TypedID>
    /**
     * Deletes a workflow instance.
     *
     * @param workflowId the workflow ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    deleteWorkflow(workflowId: string, callback?: ResultCb<TypedID>): Promise<TypedID>
    /**
     * Queries for workflow instances.
     *
     * @param query a MongoDB-style query, for example `{ "_type": "custom:article" }`
     * @param pagination optional; `skip`, `limit` and `sort`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    queryWorkflows(query: Object, pagination?: Pagination, callback?: ResultCb<Rows<TypedID>>): Promise<Rows<TypedID>>
    /**
     * Queries for workflow tasks.
     *
     * @param query a MongoDB-style query, for example `{ "_type": "custom:article" }`
     * @param pagination optional; `skip`, `limit` and `sort`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    queryWorkflowTasks(query: Object, pagination?: Pagination, callback?: ResultCb<Rows<TypedID>>): Promise<Rows<TypedID>>
}

export declare interface ChangesetSession extends Session {
    /**
     * Reads a changeset. Resolves with `null` if it doesn't exist.
     *
     * @param repository the repository, or its ID
     * @param changeset the changeset, or its ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    readChangeset(repository: string|TypedID, changeset: string|TypedID, callback?: ResultCb<Changeset>): Promise<Changeset>
    /**
     * Queries for changesets in a repository.
     *
     * @param repository the repository, or its ID
     * @param query a MongoDB-style query, for example `{ "_type": "custom:article" }`
     * @param pagination optional; `skip`, `limit` and `sort`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    queryChangesets(repository: string|TypedID, query: Object, pagination?: Pagination, callback?: ResultCb<Rows<Changeset>>): Promise<Rows<Changeset>>
    /**
     * Lists the changesets in a repository.
     *
     * @param repository the repository, or its ID
     * @param pagination optional; `skip`, `limit` and `sort`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    listChangesets(repository: string|TypedID, pagination?: Pagination, callback?: ResultCb<Rows<Changeset>>): Promise<Rows<Changeset>>
    /**
     * Lists the nodes that a changeset changed.
     *
     * @param repository the repository, or its ID
     * @param changeset the changeset, or its ID
     * @param pagination optional; `skip`, `limit` and `sort`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    listChangesetNodes<T = Node>(repository: string|TypedID, changeset: string|TypedID, pagination?: Pagination, callback?: ResultCb<Rows<T & Node>>): Promise<Rows<T & Node>>
}

export declare interface JobSession extends Session {
    /**
     * Reads a job. Resolves with `null` if it doesn't exist.
     *
     * @param jobId the job, or its ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    readJob(jobId: string|TypedID, callback?: ResultCb<Job>): Promise<Job>
    /**
     * Queries for jobs.
     *
     * @param query a MongoDB-style query, for example `{ "_type": "custom:article" }`
     * @param pagination optional; `skip`, `limit` and `sort`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    queryJobs(query: Object, pagination?: Pagination, callback?: ResultCb<Rows<Job>>): Promise<Rows<Job>>
    /**
     * Stops a running job.
     *
     * @param jobId the job, or its ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    killJob(jobId: string|TypedID, callback?: ResultCb<Job>): Promise<Job>
    /**
     * Downloads a file that a job produced, such as an export. Resolves with `null` if it doesn't exist.
     *
     * @param jobId the job, or its ID
     * @param attachmentId optional; the attachment ID (defaults to `"default"`)
     * @param opts optional; `filename`, and `a` to download it as an attachment
     * @param callback optional; called with (err, result) instead of using the returned promise
     * @returns a readable stream of the file
     */
    downloadJobAttachment(jobId: string|TypedID, attachmentId?: string, opts?: DownloadJobOptions, callback?: ResultCb<NodeJS.ReadStream>): Promise<NodeJS.ReadStream>
    /**
     * Waits for a job to finish, checking its state once a second with `readJob()`.
     * Fails if the job ends in the `ERROR` state.
     *
     * @param job the job, or its ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     * @returns the finished job
     *
     * @example
     * let job = await session.startCreateRelease(repository, { "title": "Spring" });
     * job = await session.waitForJobCompletion(job);
     */
    waitForJobCompletion(job: string|TypedID, callback?: ResultCb<Job>): Promise<Job>
    /**
     * Waits for a job to finish, like `waitForJobCompletion()`, but checks its state with `pollJob()`.
     * Fails if the job ends in the `ERROR` state.
     *
     * @param job the job, or its ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     * @returns the finished job
     */
    pollForJobCompletion(job: string|TypedID, callback?: ResultCb<Job>): Promise<Job>
    /**
     * Reads a job's current state from the job's poll endpoint.
     *
     * @param jobId the job, or its ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    pollJob(jobId: string|TypedID, callback?: ResultCb<Job>): Promise<Job>
}

export declare interface TransferSession extends Session {
    /**
     * Starts a job that exports content to an archive in a vault.
     *
     * @param sourceRefs references to what to export, such as from `buildNodeBranchReference()` or `buildBranchReference()`
     * @param opts where to store the archive: its `group`, `artifact` and `version`, plus optional `vault` (defaults to `"primary"`), `title`, `description` and `published`
     * @param configuration optional; what to include. Defaults to `tipChangesetOnly: true`.
     * @param callback optional; called with (err, result) instead of using the returned promise
     * @returns the started job. When it finishes, the archive is in the vault; download it with `downloadArchive()`.
     */
    exportArchive(sourceRefs: Array<string>|string, opts: TransferExportOpts, configuration: TransferExportConfiguration, callback?: ResultCb<StartJobResult>): Promise<StartJobResult>
    /**
     * Starts a job that exports nodes to an archive in a vault.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param nodes the nodes, or their IDs
     * @param opts where to store the archive: its `group`, `artifact` and `version`, plus optional `vault` (defaults to `"primary"`), `title`, `description` and `published`
     * @param configuration optional; what to include
     * @param callback optional; called with (err, result) instead of using the returned promise
     * @returns the started job. When it finishes, the archive is in the vault; download it with `downloadArchive()`.
     */
    exportNodes(repository: TypedID|string, branch: TypedID|string, nodes: Array<string|TypedID>|string|TypedID, opts: TransferExportOpts, configuration: TransferExportConfiguration, callback?: ResultCb<StartJobResult>): Promise<StartJobResult>
    /**
     * Starts a job that exports a whole project to an archive in a vault.
     *
     * @param project the project, or its ID
     * @param opts where to store the archive: its `group`, `artifact` and `version`, plus optional `vault` (defaults to `"primary"`), `title`, `description` and `published`
     * @param configuration optional; what to include
     * @param callback optional; called with (err, result) instead of using the returned promise
     * @returns the started job. When it finishes, the archive is in the vault; download it with `downloadArchive()`.
     */
    exportProject(project: string|TypedID, opts: TransferExportOpts, configuration: TransferExportConfiguration, callback?: ResultCb<StartJobResult>): Promise<StartJobResult>
    /**
     * Starts a job that imports an archive from a vault.
     *
     * @param targetRef a reference to where to import it, such as from `buildBranchReference()`
     * @param opts the archive to import: its `group`, `artifact` and `version`, plus optional `vault` (defaults to `"primary"`)
     * @param configuration optional; how to import it, for example `strategy` and `dryRun`
     * @param callback optional; called with (err, result) instead of using the returned promise
     * @returns the started job, whose `_doc` is the job ID. Pass it to `waitForJobCompletion()` to wait for the result.
     */
    importArchive(targetRef: string, opts: TransferImportOpts, configuration: TransferImportConfiguration, callback?: ResultCb<StartJobResult>): Promise<StartJobResult>
    /**
     * Starts a job that imports an archive from a vault into a branch.
     *
     * @param repository the repository, or its ID
     * @param branch the branch, or its ID
     * @param opts the archive to import: its `group`, `artifact` and `version`, plus optional `vault` (defaults to `"primary"`)
     * @param configuration optional; how to import it
     * @param callback optional; called with (err, result) instead of using the returned promise
     * @returns the started job, whose `_doc` is the job ID. Pass it to `waitForJobCompletion()` to wait for the result.
     */
    importArchiveToBranch(repository: TypedID|string, branch: TypedID|string, opts: TransferImportOpts, configuration: TransferImportConfiguration, callback?: ResultCb<StartJobResult>): Promise<StartJobResult>
    /**
     * Starts a job that imports an archive from a vault into a repository.
     *
     * @param repository the repository, or its ID
     * @param opts the archive to import: its `group`, `artifact` and `version`, plus optional `vault` (defaults to `"primary"`)
     * @param configuration optional; how to import it
     * @param callback optional; called with (err, result) instead of using the returned promise
     *
     * @returns the started job, whose `_doc` is the job ID. Pass it to `waitForJobCompletion()` to wait for the result.
     */
    importArchiveToRepository(repository: TypedID|string, opts: TransferImportOpts, configuration: TransferImportConfiguration, callback?: ResultCb<StartJobResult>): Promise<StartJobResult>
    /**
     * Starts a job that imports an archive from a vault into the platform, for example to create a project.
     *
     * @param opts the archive to import: its `group`, `artifact` and `version`, plus optional `vault` (defaults to `"primary"`)
     * @param configuration optional; how to import it
     * @param callback optional; called with (err, result) instead of using the returned promise
     * @returns the started job, whose `_doc` is the job ID. Pass it to `waitForJobCompletion()` to wait for the result.
     */
    importArchiveToPlatform(opts: TransferImportOpts, configuration: TransferImportConfiguration, callback?: ResultCb<StartJobResult>): Promise<StartJobResult>
}

export declare interface ArchiveSession extends Session {
    /**
     * Reads an archive's details. Resolves with `null` if it doesn't exist.
     *
     * @param archive the archive, or its ID
     * @param vault optional; the vault, or its ID (defaults to `"primary"`)
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    readArchive(archive: string|TypedID, vault?: string|TypedID, callback?: ResultCb<Archive>): Promise<Archive>
    /**
     * Updates an archive's details, replacing them with those of `archive`.
     *
     * @param archive the archive, including its `_doc`
     * @param vault optional; the vault, or its ID (defaults to `"primary"`)
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    updateArchive(archive: Archive, vault?: string|TypedID, callback?: ResultCb<Archive>): Promise<TypedID>
    /**
     * Deletes an archive.
     *
     * @param archive the archive, or its ID
     * @param vault optional; the vault, or its ID (defaults to `"primary"`)
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    deleteArchive(archive: string|TypedID, vault?: string|TypedID, callback?: ResultCb<void>): Promise<void>
    /**
     * Finds an archive by its group, artifact and version. Resolves with `null` if it doesn't exist.
     *
     * @param group the archive's group
     * @param artifact the archive's artifact
     * @param version the archive's version
     * @param vault optional; the vault, or its ID (defaults to `"primary"`)
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    lookupArchive(group: string, artifact: string, version: string, vault?: string|TypedID, callback?: ResultCb<Archive>): Promise<Archive>
    /**
     * Queries for archives in a vault.
     *
     * @param query a MongoDB-style query, for example `{ "_type": "custom:article" }`
     * @param pagination optional; `skip`, `limit` and `sort`
     * @param vault optional; the vault, or its ID (defaults to `"primary"`)
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    queryArchives(query: Object, pagination?: Pagination, vault?: string|TypedID, callback?: ResultCb<Rows<Archive>>): Promise<Rows<Archive>>
    
    /**
     * Uploads an archive ZIP file to Cloud CMS.
     * The uploaded archive will not be imediately available for use, you may need to poll the archive until is ready for use.
     */
    uploadArchive(opts: UploadArchiveOptions, file: File, fileName: string, vault?: string|TypedID,  callback?: ResultCb<TypedID>): Promise<TypedID>
    /**
     * Downloads an archive. Resolves with `null` if it doesn't exist.
     *
     * @param archive the archive, or its ID
     * @param vault optional; the vault, or its ID (defaults to `"primary"`)
     * @param callback optional; called with (err, result) instead of using the returned promise
     * @returns a readable stream of the ZIP file
     */
    downloadArchiveById(archive: string|TypedID, vault?: string|TypedID, callback?: ResultCb<NodeJS.ReadStream>): Promise<NodeJS.ReadStream>
    /**
     * Downloads an archive, found by its group, artifact and version. Resolves with `null` if it doesn't exist.
     *
     * @param group the archive's group
     * @param artifact the archive's artifact
     * @param version the archive's version
     * @param vault optional; the vault, or its ID (defaults to `"primary"`)
     * @param callback optional; called with (err, result) instead of using the returned promise
     * @returns a readable stream of the ZIP file
     */
    downloadArchive(group: string, artifact: string, version: string, vault?: string|TypedID, callback?: ResultCb<NodeJS.ReadStream>): Promise<NodeJS.ReadStream>
}

export declare interface EditorialSession extends Session {
    /**
     * Starts an editorial flow: a workflow with its own branch, for making and reviewing changes before they're merged.
     *
     * @param repository the repository, or its ID
     * @param rootBranch the branch the flow's changes will be merged into, or its ID
     * @param operation the kind of flow, for example `"edit"`
     * @param flowKey which flow to start, for example `"default"`
     * @param properties optional; properties for the flow, such as `title`
     * @param workflowData optional; data for the workflow
     * @param swimlanesObject optional; who is assigned to each swimlane
     * @param nodeRefArray optional; references to the nodes the flow is about
     * @param callback optional; called with (err, result) instead of using the returned promise
     * @returns the flow's `workflowId`, `branchId` and `workspaceId`
     */
    startEditorialFlow(repository: TypedID|string, rootBranch: TypedID|string, operation: string, flowKey: string, properties?: Object, workflowData?: Object, swimlanesObject?: Object, nodeRefArray?:Array<Object>, callback?: ResultCb<Object>): Promise<Object>
    /**
     * Reads the current task of an editorial flow.
     *
     * @param workflowId the flow's workflow ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    readCurrentTaskForEditorialFlow(workflowId: string, callback?: ResultCb<Object>): Promise<Object>
    /**
     * Moves an editorial flow on, by completing its current task with a route.
     *
     * @param workflowId the flow's workflow ID
     * @param route the route to take, for example `"approve"`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    transitionEditorialFlow(workflowId: string, route: string, callback?: ResultCb<Object>): Promise<Object>
}


export declare interface TrackerSession extends Session {
    /**
     * Records that a rendered page depends on the nodes it shows, so the page can be invalidated when they change.
     * Node IDs are read from the `data-cms-id` attributes in `page.html`. The title comes from `page.title`, or else the HTML's `<title>`. Nothing is recorded if the page has no node IDs.
     * Pages are sent to the server in batches, in the background.
     *
     * @param repositoryId the repository ID
     * @param branchId the branch ID
     * @param page the page's `path` and `html`, and optionally its `title`
     */
    trackPage(repositoryId: string, branchId: string, page: PageRendition): void
}

export declare interface ReleaseSession extends Session {
    /**
     * Starts a job that creates a release.
     *
     * @param repository the repository, or its ID
     * @param object properties for the new release, such as `title`
     * @param sourceRelease optional; an existing release to copy, or its ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     * @returns the started job, whose `_doc` is the job ID. Pass it to `waitForJobCompletion()` to wait for the result.
     */
    startCreateRelease(repository: string|TypedID, object: Object, sourceRelease?: string|TypedID, callback?: ResultCb<StartJobResult>): Promise<StartJobResult>
    /**
     * Reads a release. Resolves with `null` if it doesn't exist.
     *
     * @param repository the repository, or its ID
     * @param releaseId the release ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    readRelease(repository: string|TypedID, releaseId: string, callback?: ResultCb<RepositoryObject>): Promise<RepositoryObject>
    /**
     * Updates a release, replacing its properties with `obj`.
     *
     * @param repository the repository, or its ID
     * @param release the release, or its ID
     * @param obj the release's new properties
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    updateRelease(repository: string|TypedID, release: string|TypedID, obj: Object, callback?: ResultCb<void>): Promise<void>
    /**
     * Deletes a release.
     *
     * @param repository the repository, or its ID
     * @param release the release, or its ID
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    deleteRelease(repository: string|TypedID, release: string|TypedID, callback?: ResultCb<void>): Promise<void>
    /**
     * Queries for releases in a repository.
     *
     * @param repository the repository, or its ID
     * @param query a MongoDB-style query, for example `{ "_type": "custom:article" }`
     * @param pagination optional; `skip`, `limit` and `sort`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    queryReleases(repository: string|TypedID, query: Object, pagination?: Pagination, callback?: ResultCb<Rows<RepositoryObject>>): Promise<Rows<RepositoryObject>>
    /**
     * Lists the releases in a repository.
     *
     * @param repository the repository, or its ID
     * @param pagination optional; `skip`, `limit` and `sort`
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    listReleases(repository: string|TypedID, pagination?: Pagination, callback?: ResultCb<Rows<RepositoryObject>>): Promise<Rows<RepositoryObject>>
}

export declare interface PlatformSession extends Session {
    /**
     * Reads the platform.
     *
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    readPlatform(callback?: ResultCb<TypedID>): Promise<TypedID>
    /**
     * Reads information about the authenticated user and their tenant.
     *
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    readAuthInfo(callback?: ResultCb<Object>): Promise<Object>
    /**
     * Gets information about the authenticated user and their tenant, like `readAuthInfo()`. The first call reads it from the server; later calls use the cached value.
     *
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    getAuthInfo(callback?: ResultCb<Object>): Promise<Object>
    /**
     * Gets the platform ID. The first call reads it from the server; later calls use the cached value.
     *
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    getPlatformId(callback?: ResultCb<string>): Promise<string>
    /**
     * Builds a reference to the platform, in the form `platform://<platformId>`.
     *
     * @param callback optional; called with (err, result) instead of using the returned promise
     */
    buildPlatformReference(callback?: ResultCb<string>): Promise<string>
}

export declare interface UtilitySession extends DefaultSession {
    new(config: GitanaConfig, engine: Engine, storage: Object): UtilitySession
    /**
     * Reads the application named in the connection config.
     * Requires `application` in the connection config. The result is cached for the life of the session.
     */
    application(): Promise<Application>
    /**
     * Reads the application's project.
     * Requires `application` in the connection config. The result is cached for the life of the session.
     */
    project(): Promise<PlatformObject>
    /**
     * Reads the project's stack.
     * Requires `application` in the connection config. The result is cached for the life of the session.
     */
    stack(): Promise<Stack>
    /**
     * Lists the data stores in the project's stack.
     * Requires `application` in the connection config. The result is cached for the life of the session.
     */
    dataStores(): Promise<Array<DataStore>>
    /**
     * Gets the data stores in the project's stack, keyed by their key in the stack (for example `"content"`).
     * Requires `application` in the connection config. The result is cached for the life of the session.
     */
    dataStoresByKey(): Promise<{[key: string]: DataStore}>
    /**
     * Gets the project's content repository: the stack's `"content"` data store.
     * Requires `application` in the connection config. The result is cached for the life of the session.
     */
    repository(): Promise<Repository>
    /**
     * Lists the branches of the project's content repository.
     * Requires `application` in the connection config. The result is cached for the life of the session.
     */
    branches(): Promise<Array<Branch>>
    /**
     * Gets the branches of the project's content repository, keyed by branch ID.
     * Requires `application` in the connection config. The result is cached for the life of the session.
     */
    branchesById(): Promise<{[id: string]: Branch}>
    /**
     * Gets the branches of the project's content repository, keyed by title.
     * Requires `application` in the connection config. The result is cached for the life of the session.
     */
    branchesByTitle(): Promise<{[title: string]: Branch}>
    /**
     * Reads the `master` branch of the project's content repository.
     * Requires `application` in the connection config. The result is cached for the life of the session.
     */
    master(): Promise<Branch>
}


export declare type DefaultSession = ApplicationSession & ArchiveSession & RepositorySession & BranchSession & DomainSession & GraphQLSession & NodeSession & PrincipalSession & ProjectSession & StackSession & WorkflowSession & ChangesetSession & JobSession & TransferSession & TrackerSession & ReleaseSession & PlatformSession & EditorialSession & SidekickSession;




