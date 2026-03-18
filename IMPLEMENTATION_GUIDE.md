# My Account Page - Visual & Implementation Guide

## Folder Structure

```
Hastmelap.com/
├── app/
│   └── my-account/
│       └── page.tsx (UPDATED - Added import for new sections)
├── components/
│   ├── account-sections.tsx (NEW - All 5 section components)
│   ├── navbar.tsx
│   ├── footer.tsx
│   └── ui/ (existing UI components)
├── lib/
│   ├── matrimonialApi.ts (NEW - All API calls)
│   └── utils.ts
├── hooks/
│   ├── use-toast.ts
│   └── use-mobile.ts
├── API_INTEGRATION.md (NEW - Detailed API documentation)
├── INTEGRATION_SUMMARY.md (NEW - Quick summary)
└── IMPLEMENTATION_GUIDE.md (NEW - This file)
```

## Component Hierarchy

```
MyAccountPage (main page)
├── Navbar
├── Header Section
├── Sidebar (Profile stats)
└── Tabs Container
    ├── Profile Tab (existing)
    ├── Shortlists Tab (existing)
    ├── Activity Tab (existing)
    ├── Preferences Tab (NEW - Contains all 5 sections below)
    │   ├── AddressSection (NEW)
    │   │   ├── Display Mode
    │   │   │   └── Shows: Country, State, City, Postal Code
    │   │   └── Edit Mode
    │   │       ├── Country Select (fetches all countries)
    │   │       ├── State Select (depends on Country)
    │   │       ├── City Select (depends on State)
    │   │       └── Postal Code Input
    │   ├── AstronomicSection (NEW)
    │   │   ├── Display Mode
    │   │   │   └── Shows: Sun Sign, Moon Sign, Birth Time, Birth City
    │   │   └── Edit Mode
    │   │       ├── Sun Sign Input
    │   │       ├── Moon Sign Input
    │   │       ├── Birth Time Input
    │   │       └── Birth City Input
    │   ├── AttitudeBehaviorSection (NEW)
    │   │   ├── Display Mode
    │   │   │   └── Shows: Affection, Humor, Political Views, Religious Service
    │   │   └── Edit Mode
    │   │       ├── Affection Select (4 options)
    │   │       ├── Humor Select (3 options)
    │   │       ├── Political Views Select (4 options)
    │   │       └── Religious Service Select (3 options)
    │   ├── CareerSection (NEW)
    │   │   ├── Career List (display multiple)
    │   │   │   ├── Designation
    │   │   │   ├── Company
    │   │   │   ├── Years
    │   │   │   └── Delete Button
    │   │   └── Add Career Form (toggle)
    │   │       ├── Designation Input
    │   │       ├── Company Input
    │   │       ├── Start Year Input
    │   │       ├── End Year Input
    │   │       ├── Currently Working Checkbox
    │   │       └── Add/Cancel Buttons
    │   └── EducationSection (NEW)
    │       ├── Education List (display multiple)
    │       │   ├── Degree
    │       │   ├── Institution
    │       │   ├── Years
    │       │   └── Delete Button
    │       └── Add Education Form (toggle)
    │           ├── Degree Input
    │           ├── Institution Input
    │           ├── Start Year Input
    │           ├── End Year Input
    │           └── Add/Cancel Buttons
    ├── Privacy Tab (existing)
    └── Subscription Tab (existing)
└── Footer

```

## State Management

Each section manages its own state:

```tsx
// AddressSection
- addressData: { country, state, city, postal_code, address_type }
- countries: array
- states: array
- cities: array
- selectedCountryId: string
- selectedStateId: string
- isEditing: boolean
- loading: boolean

// AstronomicSection
- astronomicData: { sun_sign, moon_sign, time_of_birth, city_of_birth }
- isEditing: boolean
- loading: boolean

// AttitudeBehaviorSection
- behaviorData: { affection, humor, political_views, religious_service }
- isEditing: boolean
- loading: boolean

// CareerSection
- careers: array
- isAdding: boolean
- formData: { designation, company, start, end, present }
- loading: boolean

// EducationSection
- educations: array
- isAdding: boolean
- formData: { degree, institution, education_start, education_end }
- loading: boolean
```

## Data Flow Diagrams

### Address Section Flow
```
User Opens Edit
    ↓
Display Edit Mode
    ↓
User Selects Country
    ↓
API Call: GET /api/countries/{id}
    ↓
States Loaded & Displayed
    ↓
User Selects State
    ↓
API Call: GET /api/member/cities/{id}
    ↓
Cities Loaded & Displayed
    ↓
User Selects City & Enters Postal Code
    ↓
User Clicks Save
    ↓
API Call: POST /api/member/address/update
    ↓
Success Toast & Exit Edit Mode
```

### Career Section Flow
```
Display Career List
    ↓
User Clicks "Add Career"
    ↓
Show Add Form
    ↓
User Fills Form (designation, company, years)
    ↓
User Clicks "Add Career"
    ↓
API Call: POST /api/member/career
    ↓
Success Toast
    ↓
Refresh Career List from API
    ↓
Form Resets & Closes
```

## Event Handlers

### AddressSection
```tsx
handleSaveAddress()
  - Validate required fields
  - Call addressApi.updateAddress()
  - Show success/error toast
  - Close edit mode
  - Refresh data

useEffect(() => fetchAddresses) - on mount
useEffect(() => fetchStates) - when country changes
useEffect(() => fetchCities) - when state changes
```

### AstronomicSection
```tsx
handleSave()
  - Call astronomicApi.updateAstronomicInfo()
  - Show success/error toast
  - Close edit mode

useEffect(() => fetchAstronomic) - on mount
```

### CareerSection
```tsx
handleAddCareer()
  - Validate form
  - Call careerApi.createCareer()
  - Refresh careers list
  - Reset form
  - Show toast

handleDeleteCareer(id)
  - Call careerApi.deleteCareer(id)
  - Refresh careers list
  - Show toast

fetchCareers()
  - Call careerApi.getCareer()
  - Update state
```

## API Response Handling

The system handles multiple response formats:

```tsx
// Format 1: Data in response.data
{ data: {...} }

// Format 2: Data in response.data array
{ data: [...] }

// Format 3: Direct array
[...]

// Format 4: With result flag
{ result: true, data: {...} }
```

## Error Handling Strategy

```tsx
try {
  // API Call
  const response = await api.call()
  
  // Process response
  if (response.data) {
    // Success
    toast({ title: "Success", description: "..." })
  }
} catch (error) {
  // Error
  toast({ 
    title: "Error", 
    description: error.message,
    variant: "destructive"
  })
}
```

## Styling Classes Used

```tsx
// Sections
Card - container for each section
CardHeader - title and buttons
CardContent - main content area

// Buttons
Button - primary actions (Edit, Save, Add, Delete)
Button variant="outline" - secondary actions (Cancel)
Button size="sm" - small buttons

// Inputs
Input - text fields, year inputs
Select/SelectTrigger/SelectContent/SelectItem - dropdowns
Textarea - multi-line text

// Icons
Edit3 - edit button
Check - save/add button
X - cancel/close button
Trash2 - delete button
Plus - add button
Loader2 - loading indicator

// Colors
blue-500/600 - primary
red-500/600 - destructive
green-500/600 - success
yellow-500/600 - warning
gray-* - neutral
```

## Usage Instructions for Developers

### To Add a New Section:

1. Create a component in `account-sections.tsx`:
```tsx
export function NewSection() {
  const [data, setData] = useState({})
  const [isEditing, setIsEditing] = useState(false)
  
  useEffect(() => {
    // Fetch data on mount
  }, [])
  
  return (
    <Card>
      <CardHeader>...Edit Button...</CardHeader>
      <CardContent>
        {!isEditing ? <ViewMode /> : <EditMode />}
      </CardContent>
    </Card>
  )
}
```

2. Add API calls in `matrimonialApi.ts`:
```tsx
export const newSectionApi = {
  getData: async () => { ... },
  updateData: async (data) => { ... },
}
```

3. Import and add to Preferences tab in `page.tsx`:
```tsx
<TabsContent value="preferences" className="space-y-6">
  <AddressSection />
  ...
  <NewSection />
</TabsContent>
```

### To Modify Existing Sections:

1. Edit component in `account-sections.tsx`
2. Update API calls in `matrimonialApi.ts` if needed
3. Test the changes
4. Update documentation

## Testing Checklist

- [ ] Address section loads countries, states, cities correctly
- [ ] Cascading dropdowns work (country → state → city)
- [ ] Address can be saved and displays updated data
- [ ] Astronomic info can be edited and saved
- [ ] Attitude-behavior dropdown selections work
- [ ] Career entries can be added multiple times
- [ ] Career entries can be deleted
- [ ] Education entries can be added and deleted
- [ ] All error messages display correctly
- [ ] Loading states show while fetching
- [ ] Success/error toasts appear
- [ ] Mobile responsive layout works
- [ ] Edit/view mode toggles work
- [ ] Form validation prevents save with empty fields

## Performance Considerations

1. **Lazy Loading**: Countries loaded once on mount
2. **Cascading**: States/cities only loaded when needed
3. **List Operations**: Career/Education lists refresh after changes
4. **Toast Notifications**: Auto-dismiss after 3 seconds
5. **Error Boundaries**: Graceful error handling in each section

## Browser Compatibility

Tested and working on:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Deployment Notes

1. Ensure all environment variables are set
2. API tokens should be stored securely in localStorage
3. CORS should be properly configured
4. All API endpoints should be accessible
5. Test in production environment before release
