# UI/UX Visual Guide

## My Account Page Layout

```
┌─────────────────────────────────────────────────────────────────┐
│                          NAVBAR                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│     My Account                                                  │
│     Manage your profile and account settings                    │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────┐  ┌─────────────────────────────────────┐ │
│  │   SIDEBAR        │  │    MAIN CONTENT (Tabs)              │ │
│  │ ┌──────────────┐ │  │ ┌─────────────────────────────────┐ │ │
│  │ │   Profile    │ │  │ │ Profile│Shortlist│Activity│...  │ │ │
│  │ │   Photo      │ │  │ ├─────────────────────────────────┤ │ │
│  │ │  [CAMERA]    │ │  │ │                                 │ │ │
│  │ └──────────────┘ │  │ │  [PREFERENCES TAB CONTENT]      │ │ │
│  │                  │  │ │  ┌─────────────────────────────┐ │ │
│  │ Name [CROWN]     │  │ │  │ 🏠 Present Address          │ │ │
│  │ Profession       │  │ │  ├─────────────────────────────┤ │ │
│  │ [PREMIUM]        │  │ │  │ Country: [Dropdown ▼]       │ │ │
│  │                  │  │ │  │ State:   [Dropdown ▼]       │ │ │
│  │ Stats:           │  │ │  │ City:    [Dropdown ▼]       │ │ │
│  │ Views: 1247      │  │ │  │ Code:    [________]         │ │ │
│  │ Interest: 89     │  │ │  │ [Edit]              [Save]  │ │ │
│  │ Messages: 156    │  │ │  └─────────────────────────────┘ │ │
│  │ Complete: 85%    │  │ │                                 │ │ │
│  │                  │  │ │  ┌─────────────────────────────┐ │ │
│  │ Member: Jan 2024 │  │ │  │ ⭐ Astronomic Information    │ │ │
│  │                  │  │ │  ├─────────────────────────────┤ │ │
│  └──────────────────┘  │ │  │ Sun Sign:  [_________]      │ │ │
│                        │ │  │ Moon Sign: [_________]      │ │ │
│                        │ │  │ Birth Time: [_________]     │ │ │
│                        │ │  │ Birth City: [_________]     │ │ │
│                        │ │  │ [Edit]              [Save]  │ │ │
│                        │ │  └─────────────────────────────┘ │ │
│                        │ │                                 │ │ │
│                        │ │  ┌─────────────────────────────┐ │ │
│                        │ │  │ 💭 Attitude & Behavior      │ │ │
│                        │ │  ├─────────────────────────────┤ │ │
│                        │ │  │ Affection: [Select ▼]      │ │ │
│                        │ │  │ Humor:     [Select ▼]      │ │ │
│                        │ │  │ Politics:  [Select ▼]      │ │ │
│                        │ │  │ Religion:  [Select ▼]      │ │ │
│                        │ │  │ [Edit]              [Save]  │ │ │
│                        │ │  └─────────────────────────────┘ │ │
│                        │ │                                 │ │ │
│                        │ │  ┌─────────────────────────────┐ │ │
│                        │ │  │ 💼 Career                   │ │ │
│                        │ │  ├─────────────────────────────┤ │ │
│                        │ │  │ [+Add Career]               │ │ │
│                        │ │  ├─────────────────────────────┤ │ │
│                        │ │  │ • CEO, R2A (2022-2025) [X] │ │ │
│                        │ │  │ • Dev, Tech Corp (2021-Now) │ │ │
│                        │ │  └─────────────────────────────┘ │ │
│                        │ │                                 │ │ │
│                        │ │  ┌─────────────────────────────┐ │ │
│                        │ │  │ 📚 Education                │ │ │
│                        │ │  ├─────────────────────────────┤ │ │
│                        │ │  │ [+Add Education]            │ │ │
│                        │ │  ├─────────────────────────────┤ │ │
│                        │ │  │ • B.Tech, IIT Delhi         │ │ │
│                        │ │  │   (2018-2022) [X]          │ │ │
│                        │ │  │ • MBA, Delhi Univ (2023)    │ │ │
│                        │ │  └─────────────────────────────┘ │ │
│                        │ │                                 │ │ │
│                        └─────────────────────────────────────┘ │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                          FOOTER                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Address Section (Edit Mode Flow)

```
BEFORE EDIT:                    AFTER CLICKING EDIT:
┌──────────────────┐            ┌──────────────────────┐
│ Present Address  │            │ Present Address      │
│ Country: India   │  [Edit] → │ Country: [Select ▼]  │
│ State: Raj.      │            │ State:   [Disabled]  │
│ City: Alwar      │            │ City:    [Disabled]  │
│ Code: 303031     │            │ Code:    [________]  │
└──────────────────┘            │                      │
                                 │ [Save]   [Cancel]   │
                                 └──────────────────────┘

USER INTERACTION:

1. Click Country Dropdown
   ↓
2. See list: India, USA, UK, Canada...
   ↓
3. Select India (ID: 101)
   ↓
   API: GET /api/member/states/101
   ↓
4. State Dropdown becomes enabled
   ↓
5. Select Rajasthan (ID: 33)
   ↓
   API: GET /api/member/cities/33
   ↓
6. City Dropdown becomes enabled
   ↓
7. Select Alwar (ID: 1)
   ↓
8. Enter Postal Code: 303031
   ↓
9. Click Save
   ↓
   API: POST /api/member/address/update
   ↓
10. Success Toast ✓
    ↓
11. Exit Edit Mode
```

## Career Section (Add Flow)

```
Initial View:
┌─────────────────────┐
│ 💼 Career           │
├─────────────────────┤
│ [+ Add Career]      │
├─────────────────────┤
│ • CEO, R2A          │
│   2022-2025 [X]     │
└─────────────────────┘

Click [+ Add Career]:
┌─────────────────────────────────────┐
│ Add Career Form                     │
├─────────────────────────────────────┤
│ Designation: [_____________]        │
│ Company:     [_____________]        │
│ Start Year:  [____] End Year: [____]│
│ ☐ Currently working here            │
│                                     │
│ [Add Career]  [Cancel]              │
├─────────────────────────────────────┤
│ • CEO, R2A                          │
│   2022-2025 [X]                     │
└─────────────────────────────────────┘

Fill Form:
Designation: CEO
Company: R2A Inc
Start: 2022
End: 2025
Currently: ☐ (unchecked)

Click [Add Career]:
API: POST /api/member/career
Response: { result: true, ... }

Result:
┌─────────────────────────────────────┐
│ 💼 Career                           │
├─────────────────────────────────────┤
│ [+ Add Career]                      │
├─────────────────────────────────────┤
│ • CEO, R2A                          │
│   2022-2025 [X]                     │
│ • CEO, R2A Inc                      │
│   2022-2025 [X]                     │
└─────────────────────────────────────┘
```

## Dropdown Option Examples

### Affection Dropdown
```
┌──────────────────────────────┐
│ Select Affection Level       │
├──────────────────────────────┤
│ Very Affectionate      ✓     │
│ Affectionate                 │
│ Moderate                     │
│ Reserved                     │
└──────────────────────────────┘
```

### Country Dropdown
```
┌─────────────────────────────┐
│ Countries                   │
├─────────────────────────────┤
│ India              ✓        │
│ USA                         │
│ United Kingdom              │
│ Canada                      │
│ Australia                   │
│ ...                         │
└─────────────────────────────┘
```

## Loading State

```
┌──────────────────┐
│ Present Address  │
├──────────────────┤
│                  │
│ ⟳ Loading...     │
│                  │
└──────────────────┘
```

## Empty State

```
┌──────────────────┐
│ 📚 Education     │
├──────────────────┤
│                  │
│ No education     │
│ added yet        │
│                  │
│ [+Add Education] │
│                  │
└──────────────────┘
```

## Toast Notifications

### Success Toast
```
┌───────────────────────────────┐
│ ✓ Success                     │
│ Address updated successfully  │
└───────────────────────────────┘
```

### Error Toast
```
┌───────────────────────────────┐
│ ✗ Error                       │
│ Failed to update address      │
└───────────────────────────────┘
```

## Responsive Design (Mobile)

```
MOBILE VIEW (375px):
┌─────────────────────┐
│    NAVBAR           │
├─────────────────────┤
│ My Account          │
├─────────────────────┤
│ ┌─────────────────┐ │
│ │ Profile Info    │ │
│ │ (Sidebar moves  │ │
│ │  to top)        │ │
│ └─────────────────┘ │
│                     │
│ ┌─────────────────┐ │
│ │ Tabs (compact)  │ │
│ │ Prof│Short│Act..│ │
│ │ Pref│Priv│Sub   │ │
│ └─────────────────┘ │
│                     │
│ ┌─────────────────┐ │
│ │ Tab Content     │ │
│ │ (Full width)    │ │
│ └─────────────────┘ │
│                     │
│    FOOTER           │
└─────────────────────┘
```

## Component States

### Edit Button States
```
INITIAL:           HOVERING:          CLICKED:
┌──────────┐       ┌──────────┐       [Edit Mode]
│ [Edit] → │  →   │ [Edit] → │  →   Active
└──────────┘       └──────────┘       
```

### Save Button States
```
ENABLED:           DISABLED:          LOADING:
┌──────────┐       ┌──────────┐       ┌──────────┐
│[✓ Save]  │       │[Save]    │       │[⟳ Save] │
│Active    │       │Grayed    │       │Spinning │
└──────────┘       └──────────┘       └──────────┘
```

### Delete Button States
```
NORMAL:            HOVERING:
[🗑 Delete]    →   [🗑 Delete]
(Small icon)       (Larger hover)
Red text           Red highlighted
```

## Color Scheme

```
Primary Colors:
├── Blue: #3B82F6 (buttons, active states)
├── Red: #EF4444 (delete, errors)
├── Green: #22C55E (success)
├── Gray: #6B7280 (disabled, secondary)
└── Yellow: #EAB308 (warnings)

Text:
├── Primary: #000000
├── Secondary: #6B7280
├── Disabled: #D1D5DB
└── Error: #DC2626

Background:
├── White: #FFFFFF
├── Light Gray: #F3F4F6
├── Input BG: #FFFFFF
└── Hover: #F9FAFB
```

## Icon Legend

```
[✎] Edit - Click to edit section
[✓] Check - Confirm/Save action
[✕] X - Cancel/Close action
[+] Plus - Add new item
[🗑] Trash - Delete item
[⟳] Spinner - Loading
[▼] Chevron - Dropdown
[👑] Crown - Premium member
[❤] Heart - Interest/Like
[💼] Briefcase - Career
[📚] Book - Education
[🏠] House - Address
[⭐] Star - Astronomic
[💭] Thought - Attitude
```

## Animation Effects

```
TRANSITIONS:
├── Fade In: 200ms (sections appear)
├── Hover: 150ms (button effects)
├── Pulse: Continuous (loading spinner)
└── Slide Down: 100ms (dropdowns)

INTERACTIONS:
├── Click: Immediate feedback
├── Hover: Color/scale change
├── Focus: Outline highlight
└── Disabled: Opacity reduced
```

## Accessibility Features

```
├── Keyboard Navigation: Tab through inputs
├── Screen Readers: Proper labels and ARIA
├── Color Contrast: WCAG AA compliant
├── Focus Indicators: Visible when tabbing
├── Error Messages: Clear and descriptive
└── Loading States: Announced to readers
```

## Print Styles

```
When printing (/api/member/print-profile):
├── Hide buttons (Edit, Save, Delete)
├── Hide navigation
├── Show all data in readable format
├── Optimize for paper size
└── Include profile photo
```
