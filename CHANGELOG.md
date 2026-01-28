# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.2.0] - 2025-12-06

### Added

- **Phase 3: Grading Integration Foundation**
  - `gradingService.js`: CGC/PSA/SGC/BGS grade lookup utilities
    - Support 4 major grading standards with 10-point scales
    - Detailed grade conditions (Gem Mint 10 → Poor 1)
    - Functions: lookupGrades, formatGrade, getGradeColor, estimateGradeFromCondition, getGradeTier
    - Mock PSA database for testing (ready for real API integration)
  - `gradingSlice.js`: Zustand store for grade state management
    - Track graded items with certificate numbers and standards
    - Grade history tracking for price trend analysis
    - Statistics: average grade, premium count (8.5+), distribution by tier
  - `GradeInput.js`: React Native modal component for grade selection
    - Standard selector (PSA, CGC, SGC, BGS)
    - Grade search with descriptions and condition labels
    - Theme-aware styling, keyboard-safe

## [1.1.1] - 2025-12-06

### Fixed

- **Production Safety**: Added `__DEV__` guards to all console.log statements
  - Prevents debug logs from leaking to production
  - Reduces app bundle size in production builds
  - Maintains debug output in development
- **Filter Menu**: Model Cars collection now accessible from menu
  - Fixed missing case in `onOpenFilters` for 'modelcars_home' view
  - All 3 collection types (Comics, Figures, ModelCars) now filterable
- **Grid View Rendering**: Fixed undefined variable errors in grid display
  - Added `title` and `sub` variable definitions in grid render
- **Code Quality**: Improved ESLint configuration
  - Added `__DEV__` global to eslintrc
  - All core functionality tests passing (68/72)
  - Removed unused backup files
- **Error Tracking**: Verified Sentry configured as production-only

## [1.1.0] - 2025-11-26

### Added

- **Gallery System**: Multi-image support with drag-and-drop reordering
  - Multi-select modal for adding multiple images at once
  - Drag-and-drop thumbnail reordering in forms
  - Auto-cover selection (first image becomes cover)
  - Full-screen image viewer with navigation
  - Gallery thumbnails in detail pages (comics & figures)
  - Thumbnail preview strips with fade-in animations
- **Performance**: FlatList optimizations
  - Added `removeClippedSubviews`, `initialNumToRender`, `windowSize`
  - Faster scrolling and lower memory usage in large lists
- **Image Caching**: expo-image with disk cache for gallery thumbnails
- **CI/CD**: GitHub Actions workflow for lint, typecheck, and tests
- **Testing**: Jest setup with basic unit tests for utils
- **Documentation**: Updated README with features, gallery usage, backup info

### Changed

- Gallery images now use expo-image for better caching
- Thumbnails show immediately with background resize (non-blocking)
- Improved FlatList performance in comics and figures lists

### Fixed

- Gallery visibility issues in forms
- Image import handling in multi-select scenarios
- Hook dependency ordering in detail views

## [1.0.0] - 2025-11-25

### Initial Release

- Comics and Figures collection management
- Google Drive backup with OAuth
- Advanced filtering and sorting
- Export/Import (JSON, CSV, snapshots)
- Barcode/ISBN scanner
- Statistics and recommendations
- Multi-theme support (light, dark, geek)
- Portfolio banner and value tracking
