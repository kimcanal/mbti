# 🧭 성격 나침반 (Personality Lab)

> **오픈소스 심리측정 모델(OEJTS) 기반 MBTI 성향 & 8대 심리 인지기능 분석 웹 애플리케이션**

![License](https://img.shields.io/badge/License-MIT-blue.svg)
![Stack](https://img.shields.io/badge/Stack-HTML5%20%7C%20CSS3%20%7C%20Vanilla%20JS-orange.svg)
![Status](https://img.shields.io/badge/Status-Production%20Ready-green.svg)

---

## 📱 서비스 미리보기 (Screenshots)

<p align="center">
  <sub><b>메인 인트로 화면</b></sub><br>
  <br>
  <img src="assets/main.png" width="300" alt="메인 인트로 화면">
</p>

<p align="center">
  <sub><b>검사 결과 대시보드</b></sub><br>
  <br>
  <img src="assets/result.png" width="300" alt="검사 결과 대시보드">
</p>

---

## 🌟 주요 특징 (Key Features)

### 1. 🔬 오픈소스 학술 모델 기반 OEJTS 채점 엔진 (Psychometric Scoring Engine)
- **OEJTS 오픈소스 표준 (Open Extended Jungian Type Scales)**: $N = 25,568$명 실제 표본 데이터를 기반으로 검증된 오픈소스 심리측정 표준 적용.
- **방향성 점수 분포 알고리즘 (Directional Point Distribution)**: 문항별 5점 척도(-2~+2) 응답을 양방향 포인트(0~4)로 변환하여 5대 성격 축의 선호 비율(0~100%)을 정밀 산출.
- **50:50 경계선 심리 인지기능 타이 브레이커**: 정확한 50% 동점 출현 시 카를 융의 8대 심리 인지기능 점수 우위성을 반영하여 51% vs 49%로 보정(50% 교착 현상 방지).
- **🛡️ 응답 일관성 신뢰도 지수 (Response Consistency Index %)**: 동일 축 내 동일 방향 문항 간 부호 모순을 감지하여 결과 상단에 신뢰도 뱃지 표기.

### 2. ⚡ 3가지 검사 길이 선택 지원 (Test Mode Options)
- ⚡ **빠른 검사 (20문항 / 약 3분)**: 5개 축 × 각 4문항으로 빠르게 결과를 확인하는 신속 모드.
- 🎯 **표준 검사 (40문항 / 약 5분)**: 5개 축 × 각 8문항의 완벽한 대칭 균형을 가진 기본 추천 모드.
- 🔬 **풀 검사 (60문항 / 약 8분)**: 5개 축 × 각 12문항 전체를 분석하는 정밀 심층 검사 모드.

### 3. 📊 8가지 심층 대시보드 리포트
1. **종합 지표**: 성격 요약, **🔍 내 응답 기반 핵심 도출 근거 (Why You Got This Result)**, 5대 성격 축 선호 비율 게이지
2. **8대 인지기능**: 카를 융의 8대 심리 인지기능($N_e, N_i, S_e, S_i, T_e, T_i, F_e, F_i$) 배지 스펙트럼 및 HTML5 Canvas 레이더 차트 시각화
3. **강점 & 성장점**: 대표 강점 Top 5 및 성장 포인트 Top 5
4. **연애 & 대인관계**: 애정 표현 스타일 및 갈등 소통 가이드
5. **추천 커리어**: 최적의 추천 직업군 Top 6 및 조직 내 업무 스타일
6. **스트레스 솔루션**: 스트레스 발생 징후 및 맞춤 멘탈 회복 솔루션
7. **궁합 지도**: 최고 시너지 유형 vs 주의 필요 유형 가이드 & 1:1 MBTI 궁합 계산기
8. **진단 원리 & 수식**: OEJTS 방향성 합산 수식 및 본인 응답 채점 내역 가시화

### 4. 🚀 편의성 & UX 기능
- **📊 실시간 진행률 뱃지**: 검사 헤더 상단에 문항 번호와 함께 실시간 진행 백분율(예: `3%`, `50%`, `100%`) 표시.
- **🔒 전환 락 (Transition Guard)**: 중복 클릭/빠른 탭으로 인한 문항 건너뜀 및 답안 누락 방지.
- **💾 진행 상태 자동 저장 & 복원**: `localStorage` 연동으로 이탈/새로고침 시 "이어서 하기" 지원.
- **🔗 URL 딥링크 & SNS 공유**: `index.html?type=ENFP-A` 결과 URL 공유 및 Web Share API 지원.
- **💡 내 MBTI 바로보기 (직접 조회)**: 인트로 화면에서 16가지 MBTI 리포트 즉시 확인.
- **⚖️ 1:1 유형 비교 모달**: 두 유형의 융 인지기능 중첩 레이더 차트 및 주기능 배지 비교.
- **📱 모바일 터치 스와이프**: 리포트 대시보드 8개 탭 간 좌우 터치 스와이프 이동.
- **🖼️ 결과 리포트 PNG 저장**: `html2canvas` 연동으로 고해상도 이미지 다운로드 지원.

---

## 🛠️ 기술 스택 (Tech Stack)

- **Frontend**: Pure HTML5, Vanilla CSS3 (Custom Glassmorphism Design System), JavaScript (ES6+)
- **Graphics & Chart**: HTML5 Canvas API (Dynamic Radar Chart & Comparison Overlay)
- **Audio**: Web Audio API (Subtle Click & Finish Sound System)
- **Export**: html2canvas (PNG Result Card Export)
- **Architecture**: 100% Client-Side Single Page Application (SPA, Serverless, Zero Personal Data Leak)

---

## 📁 프로젝트 구조 (File Structure)

```
mbti/
├── assets/           # 리드미 스크린샷 및 UI 이미지 자산
│   ├── main.png
│   └── result.png
├── index.html        # SPA 레이아웃 및 8개 대시보드 탭, 1:1 비교 모달 구조
├── style.css         # 글래스모피즘 디자인 시스템, CSS 변수 테마 및 인지기능 배지 스타일
├── script.js         # 60문항 OEJTS 채점 엔진, 16개 MBTI 사전, Canvas 차트 렌더러
└── README.md         # 프로젝트 문서
```

---

## 📜 라이선스 & 출처 (License & Sources)

- 본 프로젝트는 자기 이해 및 탐색을 돕는 오픈소스 기반 무료 레크리에이션 웹 애플리케이션입니다.
- **심리측정 모델**: Open Extended Jungian Type Scales (OEJTS v1.2, OpenPsychometrics.org)
- **공식 상표권 고지**: MBTI® 및 Myers-Briggs Type Indicator®는 The Myers-Briggs Company의 등록 상표입니다. 본 애플리케이션은 공식 MBTI® 검사와 구별되는 오픈소스 학술 데이터 기반 참고용 도구입니다.