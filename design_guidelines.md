# Design Guidelines: Aplicativo de Nutrição Inteligente

## Design Approach: Reference-Based (Health & Recipe Apps)

Drawing inspiration from successful health and recipe platforms while maintaining originality:
- **MyFitnessPal/Noom**: Dashboard patterns, progress visualization, goal tracking
- **Yummly/Tasty**: Recipe card layouts, ingredient presentation
- **Notion**: Clean data organization, minimalist aesthetic
- **Instagram**: Photo-first interface, camera integration patterns

**Core Design Principles**:
1. Approachable & Non-Intimidating (target users don't cook)
2. Visual Progress Feedback (motivational)
3. Photo-First Experience (camera is primary input)
4. Clear Data Hierarchy (nutrition facts are critical)

## Color Palette

**Light Mode**:
- Primary Green: 145 65% 45% (health, freshness, growth)
- Secondary Orange: 25 85% 55% (energy, warmth, appetite)
- Success: 142 71% 45% (goal achievement)
- Background: 0 0% 98% (clean, minimal)
- Surface: 0 0% 100%
- Text Primary: 0 0% 13%
- Text Secondary: 0 0% 45%

**Dark Mode**:
- Primary Green: 145 50% 55%
- Secondary Orange: 25 75% 60%
- Success: 142 60% 50%
- Background: 222 15% 8%
- Surface: 222 13% 12%
- Text Primary: 0 0% 95%
- Text Secondary: 0 0% 65%

**Semantic Colors**:
- Calories: Orange variants
- Protein: 280 60% 55% (purple-blue)
- Carbs: 45 90% 55% (golden yellow)
- Fats: 200 70% 50% (light blue)
- Warning/Alert: 35 90% 55%

## Typography

**Font Stack**:
- Primary: 'Inter', system-ui, sans-serif (clean, modern, highly readable)
- Display/Headers: 'Inter', weight 700-800
- Body: 'Inter', weight 400-500
- Data/Numbers: 'Inter', weight 600 (tabular-nums for nutrition values)

**Type Scale**:
- Hero/Display: text-5xl to text-6xl, font-bold
- Page Headers: text-3xl to text-4xl, font-bold
- Section Headers: text-xl to text-2xl, font-semibold
- Card Titles: text-lg, font-semibold
- Body Text: text-base, font-normal
- Captions/Labels: text-sm, font-medium
- Nutrition Data: text-lg to text-xl, font-semibold, tabular-nums

## Layout System

**Spacing Primitives**: Use Tailwind units of 2, 4, 6, 8, 12, 16, 20
- Tight spacing: p-2, gap-2
- Standard spacing: p-4, gap-4, my-6
- Generous spacing: p-8, gap-8, my-12
- Section spacing: py-16, py-20

**Container Strategy**:
- Max width: max-w-7xl (main app container)
- Dashboard cards: max-w-md to max-w-2xl
- Recipe details: max-w-4xl
- Mobile-first: Full width containers with px-4, scale up to px-6 md:px-8

**Grid Patterns**:
- Recipe cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Dashboard metrics: grid-cols-2 lg:grid-cols-4
- Nutrition breakdown: Single column stack on mobile, 2-col on desktop

## Component Library

**Navigation**:
- Bottom tab bar (mobile-first): Home, Camera, Recipes, Profile
- Fixed position with backdrop-blur, rounded-t-2xl elevation
- Icons: 24px, active state with primary green fill and scale animation
- Desktop: Side navigation with same structure

**Photo Capture Button**:
- Large circular FAB: w-16 h-16, bg-gradient-to-br from-green to-orange
- Center of bottom nav or floating
- Camera icon: white, 32px
- Subtle pulse animation to draw attention

**Recipe Cards**:
- Aspect ratio 4:3 for recipe photos
- Overlay gradient from transparent to black/30% on images
- Title over image: text-white, font-semibold, text-lg
- Metadata row: Time, difficulty, calories (icons + text)
- Rounded corners: rounded-2xl
- Hover: scale-105 transform with shadow-xl

**Dashboard Progress Circles**:
- Large circular progress: 180px diameter for daily calorie goal
- Smaller circles: 120px for macronutrients (protein, carbs, fats)
- Color-coded strokes matching semantic colors
- Center text: consumed/target, large font-semibold
- Background ring: neutral gray, opacity 20%

**Nutrition Data Cards**:
- Clean white/dark surface cards with rounded-xl
- Header with macro name + icon (16px colored circle)
- Large number display: text-3xl, font-bold, tabular-nums
- Progress bar beneath: h-2, rounded-full, gradient fill
- "XX/YYg remaining" text: text-sm, text-secondary

**Ingredient Tags**:
- Pill-shaped: rounded-full, px-3, py-1.5
- Light green background: bg-green-50 dark:bg-green-900/20
- Dark green text: text-green-700 dark:text-green-300
- Icon prefix (checkmark for available, x for missing)

**Action Buttons**:
- Primary CTA: bg-gradient-to-r from-green to-green-600, text-white, rounded-xl, px-6, py-3, font-semibold
- Secondary: border-2 border-green, text-green, bg-transparent, hover:bg-green/5
- Destructive: Similar pattern with red/orange
- Icon buttons: w-10 h-10, rounded-full, flex items-center justify-center

**Charts & Graphs**:
- Line charts for weekly calorie trends: smooth curves, green/orange gradients beneath
- Bar charts for macro distribution: horizontal bars, color-coded
- Minimal gridlines, prominent data labels
- Interactive tooltips on hover

## Accessibility

**Color Contrast**: All text meets WCAG AA standards (4.5:1 minimum)
**Focus States**: 2px solid ring with offset, visible on all interactive elements
**Touch Targets**: Minimum 44px height for mobile buttons
**Dark Mode**: Consistent implementation across all components, reduced contrast for comfort

## Images

**Hero Section (Home/Landing)**:
- Large hero image: Vibrant overhead shot of colorful fresh ingredients on wooden surface
- Image treatment: Subtle overlay gradient to ensure text readability
- Height: 60vh on mobile, 70vh on desktop
- Text overlay: "Transform Your Ingredients Into Healthy Meals" centered, text-white

**Recipe Images**:
- High-quality food photography for all recipe cards
- Consistent styling: Natural lighting, overhead or 45° angle shots
- Focus on colorful, fresh presentations
- Image dimensions: Minimum 800x600px, aspect ratio 4:3

**Empty States**:
- Illustration of camera + ingredients when no fridge photos yet
- Simple line art style in primary green
- Friendly messaging: "Tap to capture your ingredients"

**Progress/Achievement Icons**:
- Custom illustrations for milestones (streak badges, goal achievements)
- Flat design style with green/orange accent colors
- Consistent stroke weight, rounded corners

## Interaction Patterns

**Photo Capture Flow**:
1. Large camera button with pulse animation
2. Full-screen camera view with centered capture button
3. Preview with AI processing spinner (circular, green)
4. Results slide up from bottom with bounce animation

**Recipe Selection**:
- Tap card → smooth expand animation to full-screen detail
- Swipe gestures for navigating between recipes
- "Start Cooking" button sticky at bottom

**Progress Updates**:
- Animated counter when logging food (numbers count up)
- Progress bars fill with smooth easing (duration-500)
- Confetti animation when daily goal reached

**Haptic Feedback** (mobile):
- Light tap on button press
- Success vibration on meal logged
- Gentle pulse on achievement unlocked

## Unique Design Elements

**Gradient Accents**: Use sparingly for primary CTAs and progress indicators only
**Card Elevations**: shadow-sm for resting, shadow-lg for hover, shadow-xl for active states
**Rounded Corners**: Consistent 12px (rounded-xl) for cards, 24px (rounded-2xl) for modals
**Transitions**: duration-200 for micro-interactions, duration-500 for page transitions