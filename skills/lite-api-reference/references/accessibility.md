# @babylonjs/lite API: accessibility

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `addAccessibilityNode(tree: AccessibilityTree, options: AccessibilityNodeOptions): AccessibilityNode` — Register one logical object.
- `batchAccessibilityUpdates(tree: AccessibilityTree, update: () => void): void` — Coalesce a synchronous group of mutations into one notification.
- `createAccessibilityTree(): AccessibilityTree` — Create an empty accessibility tree.
- `createHtmlTwin(tree: AccessibilityTree, options: HtmlTwinOptions): HtmlTwin` — Mount a labelled DOM region for an accessibility tree.
- `createSceneAccessibility(scene: SceneContext, options?: SceneAccessibilityOptions): SceneAccessibility` — Bind a scene to a headless accessibility tree.
- `createSceneHtmlTwin(scene: SceneContext, options?: SceneHtmlTwinOptions): SceneHtmlTwin` — Bind a scene and mount its HTML representation.
- `disposeAccessibilityTree(tree: AccessibilityTree): void` — Dispose the tree and release all observers.
- `disposeHtmlTwin(twin: HtmlTwin): void` — Remove the generated DOM.
- `disposeSceneAccessibility(adapter: SceneAccessibility): void` — Dispose the scene binding and its tree.
- `disposeSceneHtmlTwin(twin: SceneHtmlTwin): void` — Dispose the HTML view and scene binding.
- `getAccessibilityNode(adapter: SceneAccessibility, source: SceneSource): AccessibilityNode | undefined` — Return the stable logical node for a scene object.
- `getAccessibilityTag(source: object): AccessibilityTag | null` — Return the immutable metadata currently attached to an object.
- `getHtmlTwinElement(twin: HtmlTwin, node: AccessibilityNode): HTMLElement | undefined` — Return the DOM element that represents a logical node.
- `onAccessibilityTreeChanged(tree: AccessibilityTree, listener: () => void): () => void` — Observe completed tree changes.
- `removeAccessibilityNode(tree: AccessibilityTree, node: AccessibilityNode): void` — Remove a node and its descendants.
- `setAccessibilityParent(adapter: SceneAccessibility, source: SceneSource, parent: SceneSource | null | undefined): void` — Override semantic grouping without changing the render transform.
- `setAccessibilityTag(source: object, tag: AccessibilityTag | null): void` — Replace or remove one object's accessibility metadata.
- `updateAccessibilityNode(tree: AccessibilityTree, node: AccessibilityNode, patch: AccessibilityNodeOptions): void` — Apply a partial update while preserving node identity.
- `updateHtmlTwin(twin: HtmlTwin): void` — Synchronize the mounted DOM with the current tree.
- `updateSceneAccessibility(adapter: SceneAccessibility): void` — Synchronize the semantic tree immediately.

## Interfaces

- `interface AccessibilityNode` — One object in an accessibility tree.
- `interface AccessibilityNodeOptions` — Options used to register or update one logical object.
- `interface AccessibilityTag` — Declarative descriptions, roles, and ARIA attributes for a scene object.
- `interface AccessibilityTree` — Logical hierarchy independent of a DOM renderer.
- `interface HtmlTwin` — A mounted HTML representation of an accessibility tree.
- `interface HtmlTwinOptions` — Options for a browser representation of an accessibility tree.
- `interface SceneAccessibility` — Semantic projection owned by one scene.
- `interface SceneAccessibilityOptions` — Optional roots for transform-only objects that the rendering scene does not retain.
- `interface SceneHtmlTwin` — A scene binding and its owned HTML view.
- `interface SceneHtmlTwinOptions extends Omit<HtmlTwinOptions, "parent">, SceneAccessibilityOptions` — Options for mounting a scene's HTML representation.

