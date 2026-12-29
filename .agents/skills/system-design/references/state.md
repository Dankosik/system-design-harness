# Which histories can the caller observe?

## Can both writers win?

Both callers saw enough capacity. Where does one lose the right to proceed? Name what the system checks, when it checks it and which competing writes it covers. Even individually linearizable reads and writes leave a **TOCTOU** gap between checking and acting.

Trace the atomic unit through every writer, including imports and stored routines. A unique request ID excludes repeating that ID. Two distinct requests can still claim the same resource. Try writes to different rows constrained by one total (**write skew**). Compare a shared conditional write (**CAS** / row lock) with **serializable** execution and whole-operation retry, or [disjoint rights](partitioning.md) across stores.

Check both replies and a fresh observation after commit or abort. Locate actual transaction boundaries, including implicit commits and partial rollbacks. A trigger can run before a later abort. Identify any external action that survives it. If the commit reply is lost, seek [outcome evidence](../../service-contract/references/retry.md) before repeating effects. Verify isolation and constraint enforcement on the actual database engine and driver (using an engine-specific skill when installed).

## What can change while work is in flight?

Follow a real operation from what the caller saw through acceptance, execution, retry and later access. Change a relevant fact between those points. Which version controls the outcome, who can still refuse and what can the caller observe?

- For promised terms, bind the accepted intent to the values or durable revision that earned consent. If terms can expire before acceptance, define how the caller learns of a change and confirms it. Make retries recover the original decision within the promised window.
- For live authority, recheck at the protected effect or read. A historical receipt alone cannot establish current permission.
- For delayed work, verify that the required version can still be executed. Define what happens when it disappears or must be withdrawn. Keep enough evidence to explain the result without extending retention by assumption.

Use the existing record when it suffices. Comparing an old and a new request across the change can reveal whether any extra versioning is needed.

## How fresh must this read be?

Try a different replica or gateway after a successful operation. Must the reader see their own write (**read-your-writes**), retain the newest version already seen (**monotonic reads**), or observe every change completed before this read (**linearizability**)? Scope that promise to a session, object or transaction. A serial order of transactions alone need not preserve real-time order. Eventual convergence alone sets no time bound.

For a fixed quorum of N replicas, R + W > N gives overlap between a read of R and a completed write to W. Check membership, version selection and visibility of partial writes. Can a read expose an unfinished write that the next read misses? For a version floor, establish where it survives a reconnect and what happens when no eligible copy answers in time. Absence on a lagging copy cannot settle an uncertain write.
