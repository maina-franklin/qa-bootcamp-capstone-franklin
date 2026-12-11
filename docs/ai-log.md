# AI log

## Thu 10 Dec 2026: AI review of my suite (Claude)

### What it found that I agree with
- test.fail() in SR-02 could hide a second missing product. The test should first check the whole-word matches are shown, then expect the failure.
- There is no automated check yet for the price boundary (FL-06), my highest remaining risk without a result.

### What it suggested that I would leave out, and why
- A special character test now: the product owner requires it, but my higher risks come first with the time I have.
- More search terms: they would mostly repeat DEF-01 before it is fixed.

## Fri 11 Dec 2026: AI help with the write-up (Claude)

### What it did
- Wrote the README and added the "What was run" section to the test plan, taking the by-hand results from my notes in the plan.
- Drafted and revised the release recommendation, including the Hold choice, from my test plan, defect reports and tests.
- Drafted my handover opening sentences and midday update.
- Gave me the terminal commands to share my files, commit and push.
