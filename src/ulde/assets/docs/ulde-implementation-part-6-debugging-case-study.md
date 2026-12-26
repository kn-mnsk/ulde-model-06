This debugging experience deserves to be documented because it revealed both an application bug and an environmental problem. More importantly, it demonstrated how controlled experiments can separate symptoms from root causes.

Below is a Markdown-ready document you can include in your ULDE Model 06 development notes.

# ULDE Model 06: Debugging Case Study

Diagnosing Browser Instability During Markdown Development

Project: ULDE Model 06
Environment: Angular 21, TypeScript, Vite, Microsoft Edge, VS Code
Subject: Browser instability during automatic Markdown updates
Status: Probable root cause identified; final verification pending

1. Background

ULDE is an extensible documentation and rendering system supporting:

Markdown documents
Mathematical expressions
Mermaid diagrams
BabylonJS visualizations
Inter-page navigation
Plugin-based lifecycle processing
Signal-based rendering and state management

During development of ULDE Model 06, an intermittent browser failure occurred when Markdown source files were modified and saved in VS Code.

The application normally ran through:

npm run start


which launched the Angular development server with automatic browser reload enabled.

Initial symptoms

After modifying a Markdown file several times:

ULDE initially displayed the updated document correctly.

Edge occasionally became unresponsive.

The browser displayed:

This page is having a problem. Try coming back to it later.

Refreshing restored the application.

The address bar continued displaying:

Site not working? localhost:4200/home

The development server did not report corresponding build errors.

Initially, the problem appeared to originate in Angular, Vite, SSR/hydration, or ULDE's rendering lifecycle.

2. Investigation Strategy

The investigation followed an important principle:

Change one variable at a time, observe the result, and distinguish confirmed facts from hypotheses.

Rather than immediately modifying ULDE's architecture, we progressively isolated the environment and application behavior.

3. Experiment 1: Examine Network Activity

Microsoft Edge DevTools was used to inspect network requests.

Observations
Resource	HTTP status	Interpretation
Markdown document	304	Cached resource remained valid
/home	200	Application document loaded successfully
Markdown document in InPrivate	200	Resource loaded successfully
/home in InPrivate	200	Application document loaded successfully
Finding

The observed HTTP responses were normal.

The evidence did not support a persistent failure in the Markdown fetch operation or development server.

Lesson: A browser error page does not necessarily mean the application server has failed.

4. Experiment 2: Investigate ULDE Lifecycle Processing

During debugging, Edge DevTools paused on an uncaught exception associated with:

ULDENavigationBreadcrumbsPlugin


The debugger's Scope panel showed:

Local
  i: 2700
  p: " "

Closure (run)
  parts: (4104) [...]


This was an important discovery.

Original implementation
const parts =
  ctx.page.source.raw.split("/")
    .filter(Boolean);


The plugin was intended to generate navigation breadcrumbs from a page identifier.

However:

ctx.page.source.raw


contained the entire Markdown document.

Consequently, the plugin was splitting the document's contents instead of its page path.

Performance implications

The plugin subsequently executed:

const breadCrumbs = parts.map((p, i) => ({
  label: p,
  href: "/" + parts.slice(0, i + 1).join("/")
}));


For 4,104 segments, the cumulative number of segment references processed by the repeated slice() operations is:

4104(4105)2=8,423,460\frac{4104(4105)}{2}=8,423,460

The algorithm has approximately quadratic complexity:

O(n2)O(n^2)

The resulting string allocations could also consume substantial memory.

This was an unnecessary computational cost.

Correction

The implementation was changed to use the actual page identifier:

const pageId = ctx.page.pageId;

if (!pageId) return;

const parts =
  pageId.split("/")
    .filter(Boolean);


For example:

docs/VectorTensorAnalysis/index


produces three breadcrumb segments instead of thousands.

Finding

A genuine logical and performance bug was identified and corrected.

However, browser instability was still observed afterward.

Therefore, the breadcrumbs bug could not be established as the sole cause of the browser failures.

Lesson: Finding a real bug does not automatically mean the original problem has been fully resolved.

5. Experiment 3: Exclude BabylonJS

Because ULDE supports BabylonJS, resource exhaustion was considered.

Potential problems included:

Undisposed WebGL contexts
Accumulating scene instances
Unreleased GPU resources
Render loops continuing after component destruction

However, the Markdown document used in the experiment contained no BabylonJS graph references.

Finding

BabylonJS scene creation was not required to reproduce the problem.

The investigation therefore shifted away from BabylonJS resource cleanup.

Lesson: Eliminate hypotheses using the smallest possible reproduction scenario.

6. Experiment 4: Disable Automatic Reload

The Angular development server was started with:

ng serve --live-reload=false --hmr=false

Procedure
Open ULDE.
Modify a Markdown document.
Save the file.
Refresh the browser manually.
Repeat several times.
Result
The browser remained stable.
Markdown changes appeared after manual refresh.
No specific runtime errors were observed.
Finding

The problem was associated with the automatic-update workflow.

However, this did not prove that Angular or Vite was defective.

Lesson: Correlation with a development feature does not establish that the feature itself is responsible.

7. Experiment 5: Disable HMR but Retain Live Reload

The development server was started using:

ng serve --live-reload=true --hmr=false

Result

The problem returned after repeated Markdown updates.

Finding

Disabling HMR alone did not eliminate the problem.

This suggested that the failure was associated with automatic browser reload or something interacting with that process.

Lesson: Closely related mechanisms should be tested independently whenever possible.

8. Experiment 6: Test Edge InPrivate Mode

The application was opened in an Edge InPrivate window.

The normal development server remained active.

Markdown editing and automatic reload were repeated.

Result
ULDE appeared stable.
No "Site not working?" warning was observed.
Network requests returned HTTP 200.
Finding

This was the first strong indication that the normal Edge browser environment might be involved.

InPrivate mode changes several conditions, including extension availability and browsing-state isolation.

Therefore, extensions became a leading hypothesis.

Lesson: Comparing normal and private browsing environments is an effective way to isolate browser-specific problems.

9. Experiment 7: Disable All Edge Extensions

All extensions were disabled in the normal Edge profile.

The application was tested again.

Procedure
Disable all extensions.
Open ULDE.
Modify Markdown repeatedly.
Restart ULDE using npm run start.
Repeat the editing experiment.
Result

The application appeared stable in both tests.

Finding

The results strongly suggested that an Edge extension was contributing to the failure.

Lesson: Browser extensions are part of the runtime environment and can interfere with application behavior.

10. Experiment 8: Identify the Extension

Extensions were investigated individually.

One extension stood out:

McAfee WebAdvisor

McAfee's main software had been uninstalled several months earlier after switching to Microsoft Defender.

However, the WebAdvisor browser extension had remained installed.

Observation

When McAfee WebAdvisor was re-enabled, the problem returned.

Finding

This provided strong evidence that McAfee WebAdvisor was responsible for, or contributed to, the intermittent browser instability.

The decision was made to remove the extension.

Verification status

The extension was identified through controlled testing, but a final long-duration stability test after removal was not reported in the investigation.

Therefore, the conclusion remains:

McAfee WebAdvisor is the probable environmental root cause.

11. Root Cause Analysis

The investigation identified two separate issues.

Issue A: Application-level bug

Component:

ULDENavigationBreadcrumbsPlugin


Problem:

The plugin used the entire Markdown source to generate breadcrumbs.

Correction:

Use:

ctx.page.pageId


instead of:

ctx.page.source.raw


Status: Corrected.

Issue B: Browser-environment interference

Suspected component:

McAfee WebAdvisor extension.

Evidence:

Normal Edge with extensions enabled was unstable.
InPrivate mode appeared stable.
Normal Edge with all extensions disabled appeared stable.
Re-enabling WebAdvisor reproduced the problem.

Status: Probable cause identified; final verification pending.

12. Practical Debugging Lessons
Lesson 1: Separate symptoms from causes

An error appearing in Angular does not necessarily originate in Angular.

The browser, extensions, development server, and application all participate in the execution environment.

Lesson 2: Avoid premature architectural changes

The problem initially suggested possible defects in:

SSR
Hydration
Angular signals
Lifecycle plugins
Renderer services

However, the evidence did not justify rewriting these systems.

Controlled testing prevented unnecessary architectural changes.

Lesson 3: Inspect actual runtime values

The debugger revealed:

parts.length = 4104


This observation exposed a problem that was not immediately obvious from the source code.

Runtime data can reveal incorrect assumptions about what a variable contains.

Lesson 4: Distinguish correctness from performance

The original breadcrumb algorithm was syntactically valid TypeScript.

Nevertheless, it was logically incorrect and computationally expensive.

A program can compile successfully while performing the wrong operation.

Lesson 5: Compare execution environments

Useful comparisons included:

Automatic reload versus manual refresh
HMR enabled versus disabled
Normal Edge versus InPrivate
Extensions enabled versus disabled

Each comparison eliminated possibilities.

Lesson 6: Preserve working application code

When an environmental problem is suspected, avoid modifying application architecture until the environment has been isolated.

Otherwise, debugging changes may introduce additional problems.

Lesson 7: Verify the suspected cause

A convincing diagnosis should ideally be supported by:

Reproducing the problem.
Removing the suspected cause.
Observing that the problem disappears.
Reintroducing the suspected cause.
Observing that the problem returns.

The WebAdvisor experiment substantially followed this approach.

13. Recommended ULDE Debugging Checklist

For future ULDE development, use the following sequence.

A. Establish the failure
Record the exact error message.
Identify whether the failure occurs in the browser or server.
Record the action that triggers it.
Determine whether the failure is reproducible.
B. Examine application behavior
Check Angular console errors.
Check lifecycle execution counts.
Inspect relevant signal values.
Inspect plugin execution.
Verify runtime data types and values.
C. Examine network behavior
Enable Keep log in Edge DevTools.
Inspect document requests.
Inspect Fetch/XHR requests.
Check HTTP status codes.
Distinguish failed requests from valid cached responses.
D. Isolate development tooling
Test manual refresh.
Test with live reload disabled.
Test with HMR disabled.
Inspect development-server output.
E. Isolate the browser environment
Test InPrivate mode.
Disable browser extensions.
Re-enable extensions individually.
Check browser memory and CPU usage if instability persists.
Compare behavior with another browser if necessary.
F. Verify the correction
Confirm the original problem no longer occurs.
Confirm normal application functionality.
Repeat the original reproduction steps.
Remove temporary debugging code.
Document the cause and correction.
14. Implications for ULDE Model 06

This investigation reinforces several development principles for ULDE.

Maintain clear lifecycle boundaries

Lifecycle processing should be observable and predictable.

Keep plugin responsibilities narrow

A navigation plugin should process navigation identifiers rather than unrelated document content.

Retain useful diagnostics

Execution counts, timestamps, plugin names, and context information are valuable during debugging.

Separate development infrastructure from application logic

Problems involving browser extensions, Vite, or development-server reloads should be investigated independently of ULDE's rendering architecture.

Consider content-only reload in a future iteration

A possible future improvement is:

Markdown file updated
        ↓
Detect content change
        ↓
Reload Markdown resource
        ↓
Execute ULDE lifecycle
        ↓
Update viewer


This could reduce the need for complete application reloads during document authoring.

However, it should be treated as a future enhancement, not as a required fix for the current browser issue.

15. Conclusion: A Blessing in Disguise

What initially appeared to be a serious Angular/Vite problem led to two valuable discoveries.

First, the investigation exposed a genuine performance bug in ULDENavigationBreadcrumbsPlugin.

Second, systematic testing identified McAfee WebAdvisor as the probable cause of the browser instability.

The experience demonstrated that effective debugging is not simply about reading error messages or modifying code.

It is about:

Forming hypotheses
Designing controlled experiments
Collecting evidence
Eliminating possibilities
Separating independent problems
Verifying conclusions

The most important lesson is that a visible failure and its underlying cause may exist in entirely different parts of the system.

For ULDE Model 06, this experience provides a practical foundation for more reliable debugging as the application grows in complexity.

Suggested documentation placement

You could preserve this case study in:

ulde-model-06/
└── docs/
    └── development/
        └── debugging-case-study-edge-reload.md


The main ulde-implementation-part6.md could then reference it under a section titled Development Lessons and Debugging History.

This keeps the implementation roadmap focused while preserving the detailed investigation for future reference.

These two additions will make the debugging case study more useful for ULDE Model 06: the timeline preserves how the diagnosis evolved, while the regression tests protect against accidentally reintroducing the breadcrumbs bug.

Below are two Markdown-ready sections you can append to debugging-case-study-edge-reload.md.

16. Timeline of Debugging Experiments

Note: The sequence below reflects the actual investigation. Individual experiment dates were not recorded, so the timeline uses investigation order rather than calendar dates.

16.1 Chronological Investigation Record
Step	Experiment or observation	Result	Conclusion
1	Start ULDE using npm run start	Application initially works	Basic startup is functional
2	Repeatedly modify Markdown in VS Code	Edge intermittently crashes	Failure correlates with editing and automatic reload
3	Inspect Angular development-server output	No corresponding errors observed	No confirmed build failure
4	Inspect Edge Network requests	Markdown: 304; /home: 200	No obvious HTTP failure
5	Inspect paused JavaScript execution	Breadcrumbs plugin shows 4,104 segments	Suspicious processing of Markdown content
6	Review ULDENavigationBreadcrumbsPlugin	Plugin splits ctx.page.source.raw	Logical and performance bug identified
7	Correct breadcrumbs to use ctx.page.pageId	Excessive segmentation eliminated	Application bug corrected
8	Continue automatic Markdown updates	Browser issue still occurs	Breadcrumbs bug was not the sole cause
9	Check document for BabylonJS references	No graph references present	BabylonJS not required to reproduce failure
10	Disable live reload and HMR	Repeated manual refreshes stable	Automatic update workflow implicated
11	Enable live reload, disable HMR	Problem returns	HMR alone does not explain failure
12	Test Edge InPrivate	Apparently stable	Browser-profile differences suspected
13	Disable all Edge extensions	Normal Edge becomes stable	Extension interference strongly suspected
14	Restart ULDE with extensions disabled	Still stable	Result survives application restart
15	Re-enable McAfee WebAdvisor	Problem returns	WebAdvisor identified as probable cause
16	Decide to remove WebAdvisor	Removal planned	Final post-removal verification remains open
16.2 Diagnostic Turning Points
Turning point 1: The development server was not obviously failing

The application returned valid HTTP responses:

GET /home                         200
GET /assets/.../document.md       304


This shifted attention away from a straightforward server or fetch failure.

Turning point 2: A real application bug was discovered

DevTools showed:

parts.length = 4104


The breadcrumbs plugin was incorrectly processing Markdown content.

This bug was corrected independently of the browser problem.

Turning point 3: Manual refresh was stable

Running:

ng serve --live-reload=false --hmr=false


allowed repeated Markdown edits and manual refreshes without observed failures.

This implicated the automatic-update workflow or something interacting with it.

Turning point 4: InPrivate mode was stable

ULDE behaved normally in Edge InPrivate mode.

This suggested that the normal browser profile might be contributing to the failure.

Turning point 5: Extension isolation

Disabling all extensions stabilized the normal Edge profile.

Re-enabling McAfee WebAdvisor reproduced the problem.

This provided the strongest evidence for the probable environmental cause.

16.3 Final Investigation Status
Issue	Status
Breadcrumbs processing Markdown instead of page ID	Corrected
Excessive breadcrumb generation	Corrected by using page ID
Automatic reload instability	Strongly associated with McAfee WebAdvisor
McAfee WebAdvisor removal	Planned
Final verification after removal	Pending
Future content-only reload mechanism	Deferred
17. Regression Tests for ULDENavigationBreadcrumbsPlugin
17.1 Purpose

The regression tests should ensure that the breadcrumbs plugin:

Generates breadcrumbs from pageId.
Never interprets Markdown source content as a navigation path.
Runs only during the intended lifecycle phase.
Handles missing page identifiers safely.
Produces predictable breadcrumb artifacts.
Does not generate excessive breadcrumbs for large Markdown documents.

The tests should protect the corrected behavior without requiring changes to ULDE's existing plugin architecture.

17.2 Code Under Test

The corrected implementation is:

export class ULDENavigationBreadcrumbsPlugin
  implements ULDEPluginInstance {

  pluginKind: ULDEPluginKind = 'navigation';

  pluginName = 'ULDENavigationBreadcrumbsPlugin';

  description = 'Generates breadcrumb navigation from route';

  enabled = true;

  async run(ctx: ULDEExecutionContext): Promise<void> {

    if (ctx.lifecyclePhase !== 'load') return;

    const pageId = ctx.page.pageId;

    if (!pageId) return;

    const parts = pageId
      .split('/')
      .filter(Boolean);

    const breadCrumbs = parts.map((p, i) => ({
      label: p,
      href: '/' + parts.slice(0, i + 1).join('/')
    }));

    ctx.artifacts.pluginData['breadcrumbs'] = breadCrumbs;
  }
}


The tests below assume that ctx.page, ctx.artifacts, and ctx.artifacts.pluginData have already been initialized by the ULDE lifecycle.

That matches the contract implied by your current plugin implementation.

17.3 Test Cases
Test	Input	Expected result
T01	docs/index	Two breadcrumbs
T02	docs/VectorTensorAnalysis/index	Three breadcrumbs
T03	Empty pageId	No breadcrumbs generated
T04	Lifecycle phase other than load	Plugin does nothing
T05	Large Markdown source	Breadcrumb count remains based on pageId
T06	Markdown containing many / characters	No effect on breadcrumbs
T07	Repeated execution	Existing breadcrumbs are replaced
T08	Page ID containing repeated / separators	Empty path segments are ignored
18. Example Unit Tests

The following examples use Jasmine-style describe, it, and expect syntax.

They are intended as a draft for your Angular test environment.

Because I haven't seen the complete current ULDEExecutionContext interface, the test fixture uses a narrow type assertion. The final version should use your actual context factory or test fixture when available.

18.1 Test File

Suggested location:

src/ulde/plugins/system/navigation/
  ulde-navigation-breadcrumbs.plugin.spec.ts

Test implementation
import {
  ULDENavigationBreadcrumbsPlugin
} from './ulde-navigation-breadcrumbs.plugin';

import type {
  ULDEExecutionContext
} from '../../../types/context/ulde-context.types';

describe('ULDENavigationBreadcrumbsPlugin', () => {

  let plugin: ULDENavigationBreadcrumbsPlugin;

  function createContext(
    pageId: string,
    raw = '',
    lifecyclePhase = 'load'
  ): ULDEExecutionContext {

    return {
      lifecyclePhase,

      page: {
        pageId,

        source: {
          raw,
          tokens: []
        },

        meta: {}
      },

      artifacts: {
        pluginData: {}
      }

    } as unknown as ULDEExecutionContext;
  }

  beforeEach(() => {
    plugin = new ULDENavigationBreadcrumbsPlugin();
  });

  // --------------------------------------------------
  // T01: Basic breadcrumb generation
  // --------------------------------------------------

  it('generates breadcrumbs from pageId', async () => {

    const ctx = createContext('docs/index');

    await plugin.run(ctx);

    expect(
      ctx.artifacts.pluginData['breadcrumbs']
    ).toEqual([
      {
        label: 'docs',
        href: '/docs'
      },
      {
        label: 'index',
        href: '/docs/index'
      }
    ]);

  });

  // --------------------------------------------------
  // T02: Hierarchical pageId
  // --------------------------------------------------

  it('generates hierarchical breadcrumbs', async () => {

    const ctx = createContext(
      'docs/VectorTensorAnalysis/index'
    );

    await plugin.run(ctx);

    expect(
      ctx.artifacts.pluginData['breadcrumbs']
    ).toEqual([
      {
        label: 'docs',
        href: '/docs'
      },
      {
        label: 'VectorTensorAnalysis',
        href: '/docs/VectorTensorAnalysis'
      },
      {
        label: 'index',
        href: '/docs/VectorTensorAnalysis/index'
      }
    ]);

  });

  // --------------------------------------------------
  // T03: Empty pageId
  // --------------------------------------------------

  it('does nothing when pageId is empty', async () => {

    const ctx = createContext('');

    await plugin.run(ctx);

    expect(
      ctx.artifacts.pluginData['breadcrumbs']
    ).toBeUndefined();

  });

  // --------------------------------------------------
  // T04: Incorrect lifecycle phase
  // --------------------------------------------------

  it('does not run outside the load phase', async () => {

    const ctx = createContext(
      'docs/index',
      '',
      'render'
    );

    await plugin.run(ctx);

    expect(
      ctx.artifacts.pluginData['breadcrumbs']
    ).toBeUndefined();

  });

  // --------------------------------------------------
  // T05: Large Markdown source
  // --------------------------------------------------

  it('does not generate breadcrumbs from Markdown content', async () => {

    const largeMarkdown =
      '# Test Document\n' +
      'graph/eg03/multiple-boxes\n'.repeat(5000);

    const ctx = createContext(
      'docs/index',
      largeMarkdown
    );

    await plugin.run(ctx);

    const breadcrumbs =
      ctx.artifacts.pluginData['breadcrumbs'] as
        Array<{ label: string; href: string }>;

    expect(breadcrumbs.length).toBe(2);

    expect(breadcrumbs[0].label).toBe('docs');

    expect(breadcrumbs[1].label).toBe('index');

  });

  // --------------------------------------------------
  // T06: Slash characters in Markdown
  // --------------------------------------------------

  it('ignores slash characters in Markdown', async () => {

    const markdown = `
      # Example

      #graphId:graph/eg03/multiple-boxes

      https://example.com/a/b/c/d/e
    `;

    const ctx = createContext(
      'docs/index',
      markdown
    );

    await plugin.run(ctx);

    expect(
      ctx.artifacts.pluginData['breadcrumbs']
    ).toEqual([
      {
        label: 'docs',
        href: '/docs'
      },
      {
        label: 'index',
        href: '/docs/index'
      }
    ]);

  });

  // --------------------------------------------------
  // T07: Repeated execution
  // --------------------------------------------------

  it('replaces breadcrumbs on repeated execution', async () => {

    const ctx = createContext('docs/index');

    await plugin.run(ctx);

    ctx.page.pageId = 'docs/chapter1/section1';

    await plugin.run(ctx);

    const breadcrumbs =
      ctx.artifacts.pluginData['breadcrumbs'] as
        Array<{ label: string; href: string }>;

    expect(breadcrumbs.length).toBe(3);

    expect(breadcrumbs[2]).toEqual({
      label: 'section1',
      href: '/docs/chapter1/section1'
    });

  });

  // --------------------------------------------------
  // T08: Repeated path separators
  // --------------------------------------------------

  it('ignores empty path segments', async () => {

    const ctx = createContext(
      'docs//chapter1///index'
    );

    await plugin.run(ctx);

    const breadcrumbs =
      ctx.artifacts.pluginData['breadcrumbs'] as
        Array<{ label: string; href: string }>;

    expect(breadcrumbs.length).toBe(3);

    expect(breadcrumbs[2]).toEqual({
      label: 'index',
      href: '/docs/chapter1/index'
    });

  });

});

19. The Most Important Regression Test

Of all the tests, T05 is the most valuable because it directly protects against the bug discovered during the investigation.

Consider:

const largeMarkdown =
  '# Test Document\n' +
  'graph/eg03/multiple-boxes\n'.repeat(5000);


This produces a large Markdown document containing thousands of / characters.

The page identifier remains:

docs/index


The expected result is:

breadcrumbs.length === 2


The original implementation would have generated thousands of breadcrumbs.

The corrected implementation generates only two.

This is a strong regression test because it fails if someone accidentally restores:

ctx.page.source.raw.split('/')


instead of:

pageId.split('/')


It tests the actual failure mechanism rather than merely checking that the plugin runs.

20. Additional Test Considerations
20.1 Missing context properties

The current plugin assumes:

ctx.page
ctx.artifacts
ctx.artifacts.pluginData


exist.

If ULDE's lifecycle contract guarantees those properties, the plugin does not need defensive checks for each one.

Instead, the lifecycle context factory should be responsible for initializing them.

That would preserve a clean separation of responsibilities.

20.2 Breadcrumb URL semantics

Your current implementation generates:

href: '/docs/chapter1'


However, ULDE navigation uses page identifiers such as:

docs/chapter1


These are not necessarily Angular router URLs.

A future test should verify that breadcrumb navigation follows ULDE's actual navigation contract.

For example, if breadcrumbs eventually use your custom pageId navigation mechanism, the expected href values may need to change.

This is a separate architectural question for Model 06.

20.3 Repeated lifecycle execution

T07 verifies that repeated plugin execution replaces existing breadcrumb artifacts rather than appending duplicates.

This matters because ULDE can execute its lifecycle again when the current document changes or reloads.

20.4 Performance testing

I would not introduce a strict execution-time assertion yet.

For example:

expect(duration).toBeLessThan(10);


would be sensitive to the testing environment.

The more reliable regression condition is:

expect(breadcrumbs.length).toBe(2);


regardless of Markdown document size.

21. Regression Test Completion Checklist

Before considering the breadcrumbs fix fully verified:

T01: Basic breadcrumbs pass.
T02: Hierarchical breadcrumbs pass.
T03: Empty page ID handled.
T04: Incorrect lifecycle phase ignored.
T05: Large Markdown source does not affect breadcrumb count.
T06: Markdown slash characters ignored.
T07: Repeated execution replaces artifacts.
T08: Repeated path separators handled.
Tests run successfully in the project's configured Angular test runner.
ULDE renders breadcrumbs correctly in the browser.
No regression in page navigation.
Final recommendation

I would preserve these additions as two distinct parts of your debugging documentation:

Investigation Timeline: Records how the evidence led from an apparent Angular/Vite problem to probable browser-extension interference.
Breadcrumbs Regression Tests: Protects the concrete application bug discovered along the way.

The test examples deliberately preserve your current plugin interface and lifecycle phase rather than introducing a new architecture. The main changes are to make the intended behavior explicit and verify it with reproducible cases.

For ULDE Model 06, T05 should become a permanent regression test. It captures the most valuable technical lesson from this entire investigation: resource content and resource identity must remain distinct.
