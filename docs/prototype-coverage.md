# Prototype coverage

Screens built in this repository, grouped by module.
Only implemented screens are listed.

## Management

| Page | Path | JIRA |
|------|------|------|
| Webhooks (Integrations) | [/webhooks/](https://ikramchebbiitrs.github.io/ekara-ui-prototype/webhooks/) | [DFY-23383](https://iplabel.atlassian.net/browse/DFY-23383) — list CRUD, service sections, `localStorage` mock (`ekara-prototype-webhooks`) |
| SSO (Integrations) | [/sso/](https://ikramchebbiitrs.github.io/ekara-ui-prototype/sso/) | Management Integrations list — sortable columns, kebab Edit/Delete, Add SSO drawer, `localStorage` mock (`ekara-prototype-sso`) |
| Groups (Integrations) | [/groups/](https://ikramchebbiitrs.github.io/ekara-ui-prototype/groups/) | [DFY-24465](https://iplabel.atlassian.net/browse/DFY-24465) — list (Name + avatar, Profil, Workspaces, Priority), default sort Priority desc, centered New/Edit modal (priority 0–9), `localStorage` mock (`ekara-prototype-groups`) |

## Measures

| Page | Path | JIRA |
|------|------|------|
| RUM user journey mapping | [/measures/explore/rum/user-journey-mapping/](https://ikramchebbiitrs.github.io/ekara-ui-prototype/measures/explore/rum/user-journey-mapping/) | [DFY-21875](https://iplabel.atlassian.net/browse/DFY-21875) / [DFY-23088](https://iplabel.atlassian.net/browse/DFY-23088) — path exploration mock (`?demo=empty`, `?demo=error` for states) |
| Incidents | [/measures/explore/incidents/](https://ikramchebbiitrs.github.io/ekara-ui-prototype/measures/explore/incidents/) | [CR-2904](https://iplabel.atlassian.net/browse/CR-2904) — Error column with repeated-message counts, column search, select up to 10, Actions group exclusion, row exclusion, Details panel with an Errors section. Illustrative rows, in memory for the session. |

## Infrastructure

*(none yet)*

## Settings

| Page | Path | JIRA |
|------|------|------|
| Alert rules | [/settings/alerts/](https://ikramchebbiitrs.github.io/ekara-ui-prototype/settings/alerts/) | [DFY-23972](https://iplabel.atlassian.net/browse/DFY-23972) — minimum gap (drawer), sortable table columns (session), `localStorage` mock (`ekara-prototype-alert-rules`) |
| RUM Trackers | [/settings/rum/trackers/](https://ikramchebbiitrs.github.io/ekara-ui-prototype/settings/rum/trackers/) | [DFY-23522](https://iplabel.atlassian.net/browse/DFY-23522) — multi-metric RUM threshold drawer (`+ Add a metric`, no duplicate metrics), per-metric official defaults and read-only fields in `METRIC_THRESHOLD_PRESETS` (`assets/js/rum-trackers.js`, validated at load + E2E), `localStorage` mocks (`ekara-prototype-rum-trackers`, `ekara-prototype-rum-tracker-thresholds`); row kebab: Thresholds, Delete (confirm dialog), Enable/Disable |

## Ekara Green

*(none yet)*

## Incident Guard

*(none yet)*
