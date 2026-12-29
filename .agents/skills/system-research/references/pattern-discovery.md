# Patterns from guarantees

Describe the failure before naming a pattern. Search by the invariant, who observes the effect and where work can stop. Use a pattern catalog to find vocabulary, then inspect a specification or implementation that explains how the mechanism works.

Follow an ordinary success and the interruption that motivated the pattern. Identify the durable record, the actor allowed to advance it, the observer's next safe action and the assumptions needed for progress. Change one assumption and check where the guarantee ends.

For example, enqueuing a job in the same transaction as a business write prevents one from committing without the other. It leaves open what happens when the worker calls an external provider and loses the reply. A local retry policy alone cannot establish what the provider committed.

Carry over only the parts that preserve the required observation. Explain what work remains with the application or operator. If the existing path already supplies the mechanism, keep it.
