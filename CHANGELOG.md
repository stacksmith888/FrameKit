# Changelog

All notable changes to `@framekit/kit` and the FrameKit templates. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the kit uses
[semantic versioning](https://semver.org/).

## [Unreleased]

Pieces first built for the examples gallery, now in the kit.

### Added

- `cursorClickTimes()`: when each AnimatedCursor click happens, in seconds, to time what it does
- `samplesFromWords()`: a stand-in AudioWaveform from a transcript's word timings, when there is
  no audio file
- `boundsAround()`: a MapPins region centred on one place
- `parseCsv()`: a small CSV reader (header row, quoted fields) for data-driven videos
- SegmentedProgress: a story-style progress bar, one segment per part
- GradientBackdrop: soft color fields drifting slowly behind its content
- DataNote: a small pill that names the data source or says "Sample data"
- Captions `mode="char"`: each word types itself out while it is spoken, with a caret; and
  `align="start"` for left-aligned captions

## [0.2.0] - 2026-12-03

Pack 2: 18 components and 8 templates, all free. Nothing in the core set was renamed or removed.

### Added

- 8 new video templates, including LaunchDayKit with five 1270×760 stills
- Captions and AudioWaveform for podcast and interview clips
- KineticHeadline and TickerMarquee for kinetic type
- RaceBarChart, FunnelChart, Leaderboard and MapPins (Natural Earth data)
- ContributionHeatmap, AreaChart and Sparkline for recaps
- ChatConversation, TerminalTyper and NotificationStack
- DashboardMockup with chart panels, and a generic SocialPostCard
- CameraZoom and SpotlightMask, with a region editor in the playground
- Templates: YearInReview, MilestoneCelebration, Audiogram, SpeakerAnnouncement, FeatureSpotlight,
  AIProductDemo, AppPreview (vertical first) and LaunchDayKit
- What's new page, and Pack 2 filters in the gallery and the playground

### Changed

- Every component and template is free; paid plans are switched off

## [0.1.0] - 2026-12-02

### Added

- 24 components for web and Remotion: charts, text, product mockups, transitions and brand
- Templates: ProductLaunch, StatsRecap, Changelog and TestimonialReel
- Docs site with a playground, and the shadcn registry
- FrameKit Automation: the CLI and the changelog-video GitHub Action
