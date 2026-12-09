# 소유자 프로젝트 상세 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 승인된 소유자 상세 디자인을 여섯 메뉴로 구현하고 기존 작업과 권한을 보존한다.

**Architecture:** 프로젝트 서버 페이지가 소유권을 확인한 뒤에만 대시보드를 렌더링한다. 클라이언트 탭은 패널을 마운트한 상태에서 표시만 바꾸며, 요약은 기존 사용자 권한으로 읽을 수 있는 데이터로 채운다.

**Tech Stack:** Next.js App Router, React, CSS Modules, Supabase, Playwright.

**Spec:** [승인된 HTML](../../design/devtrace-owner-dashboard.html)

## 범위와 검증

- [x] Playwright에서 여섯 메뉴 표시와 초안 입력 유지를 고정하고 구현 전 실패를 확인했다. 실시간 수신과 방문자 UI 격리도 검증했다.
- [x] `projects/[id]/page.tsx`의 소유자 분기에 대시보드와 스타일 모듈을 적용하고 기록, 일지, 커뮤니티, 연동, 설정을 기존 컴포넌트에 연결했다.
- [x] 공개 현황, 조회 가능한 기록과 도구 상태, 공개 일지 및 피드백을 표시했다. 팔로워 총수와 신규 피드백 판정은 현재 데이터 경계에서 제공되지 않는다. 비공개 활동은 기존 7일 집계를 사용한다.
- [x] 방문자 미리보기를 비로그인 권한으로 조회하고, 공개 철회와 키보드·모바일 탐색을 확인했다. 데모와 누락된 집계는 기존 분기 및 상태 표시를 자체 검토했다.
- [x] 전체 Playwright, lint, typecheck, build 및 세 화면 폭의 캡처를 확인했다. [검증 기록](../../TEST_REPORT.md#2026-12-08-소유자-프로젝트-대시보드)
