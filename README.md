# Reactivity Research. Build State Manager from Scratch

An exploratory research project on reactivity, aiming to answer the question:  
**how would I design a state manager today from scratch?**

The implementation is inspired by the **Nanostores** approach, which itself was influenced by **Svelte’s reactivity model**.

This project is not a production-ready library, but rather a small experimental lab where core ideas behind modern state management are implemented and analyzed from first principles.

## Topics explored in this project

### 1. Atomic state model

We explore the concept of atomic state (signals / atoms) and compare it with centralized store approaches.

Key questions:

- Why atomic state scales better in some cases
- Where centralized stores are simpler and more predictable
- Trade-offs in complexity, performance, and mental model

### 2. Environment-agnostic state

The state layer is designed to be framework-agnostic.

This means:

- No dependency on React, Vue, or any rendering system
- Core logic can run in Node.js, browser, or any JS environment
- UI frameworks are treated as adapters, not owners of state

### 3. Listener queue and batching

One of the key problems in reactive systems is controlling update propagation.

This project implements:

- A queue-based notification system for subscribers
- Batched execution of updates
- Deduplication of listeners within a single batch cycle

We explore how and why batching is necessary to avoid redundant updates in graph-based reactivity.

### 4. Reactivity model

We implement a minimal reactive system based on:

- signals (atomic state units)
- subscriptions
- propagation of updates through a dependency graph

The goal is to understand how reactive systems behave under:

- nested updates
- cascading updates
- shared dependencies

### 5. React adapter

A lightweight adapter is provided for React integration.

It demonstrates how a framework like React can consume an external reactive system using:

- subscriptions
- external store synchronization patterns (e.g. `useSyncExternalStore` conceptually)

This separation highlights the difference between:

- state engine
- rendering engine

## Key ideas

- State is independent from UI
- Updates must be controlled, not implicit
- Reactivity is a graph traversal problem
- Batching is not an optimization — it is a correctness mechanism in shared dependency graphs

## Playground

The project includes a small interactive playground where you can observe:

- signal updates in real time
- batching behavior
- listener execution order
- queue processing

## Related inspiration

- Svelte reactivity model
- Nanostores architecture
- Zustand subscription system
- MobX graph-based reactivity (conceptually)

## Disclaimer

This project is for educational and research purposes only.  
It intentionally avoids production-level complexity in favor of clarity and transparency of core mechanisms.
