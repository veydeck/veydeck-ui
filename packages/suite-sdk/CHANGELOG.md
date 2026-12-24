# 版本日志

格式遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [Semantic Versioning](https://semver.org/lang/zh-CN/)。

## [Unreleased]

## [0.2.0-beta.1] - 2026-12-22

### Changed

- 主题消息仅传递主题偏好和实际明暗配色，套件可通过快照区分系统与主控来源。

### Fixed

- 忽略无效主题消息及其他窗口的主题更新，避免套件意外停止跟随系统配色。

## [0.1.0] - 2026-12-17

- 发布首个正式版本，提供套件与主控桥接、主题和语言同步、导航请求及统一通知。

## [0.1.0-alpha.1] - 2026-10-13

### Added

- 首次发布 `@veydeck/suite-sdk` 套件集成 SDK。
- 提供套件端桥接、主控端桥接、主题同步、语言同步和消息订阅能力。
- 支持套件导航请求、统一通知和独立运行时降级。
- 通过 `glassEnabled` 同步 Liquid Glass 材质偏好，并应用到根节点的 `data-glass` 属性；未指定时默认开启材质。
