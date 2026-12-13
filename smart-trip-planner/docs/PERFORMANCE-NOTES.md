# Performance Notes

The performance evaluation used a seeded itinerary containing 520 activities. The main rendering risk in this scenario is mounting and updating too many activity cards when users scroll, edit a card, search, or move activities between day columns.

The planner uses list virtualization for long day columns. Testing confirmed that a column with 30 activities renders all 30, while a column with 31 switches to a virtualized view with only four cards mounted. In the larger fixture, 20 items were initially mounted, while keyboard navigation could still reach the final item. This reduces the number of DOM elements without removing activities from the underlying data.

Browser instrumentation also showed limited component work during common interactions: editing invoked one card and one column; scrolling invoked four cards and one column; searching invoked six column renders; and transferring an activity invoked six card renders. The 520-activity trace contains 12,329 events and six action marks covering Load, Scroll, Edit, Save, Search, and Clear.

These results indicate that virtualization limits large-list rendering, while the interaction probes help identify unnecessary updates. The measurements are browser observations from the tested environment, not universal performance guarantees.