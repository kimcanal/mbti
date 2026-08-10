/* =========================================================
   성격 나침반 — MBTI 성향 테스트
   브라우저에서 바로 계산되는 간단한 성향 리포트
   ========================================================= */

/* ------------------ WEB AUDIO API SYSTEM ------------------ */
let soundEnabled = false;
let audioCtx = null;

function playSound(type) {
  if (!soundEnabled) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    const now = audioCtx.currentTime;

    if (type === 'click') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(480, now);
      osc.frequency.exponentialRampToValueAtTime(600, now + 0.08);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (type === 'prev') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(400, now);
      osc.frequency.exponentialRampToValueAtTime(300, now + 0.08);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (type === 'finish') {
      const freqs = [523.25, 659.25, 783.99, 1046.50];
      freqs.forEach((f, idx) => {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.connect(g);
        g.connect(audioCtx.destination);
        o.type = 'triangle';
        o.frequency.setValueAtTime(f, now + idx * 0.07);
        g.gain.setValueAtTime(0.15, now + idx * 0.07);
        g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.4);
        o.start(now + idx * 0.07);
        o.stop(now + idx * 0.07 + 0.4);
      });
    }
  } catch (e) { console.error(e); }
}

/* ------------------ AXES DEFINITION ------------------ */
const AXES = {
  EI: { pos: 'E', neg: 'I', posLabel: '외향형 (Extraversion)', negLabel: '내향형 (Introversion)' },
  SN: { pos: 'S', neg: 'N', posLabel: '감각형 (Sensing)', negLabel: '직관형 (Intuition)' },
  TF: { pos: 'T', neg: 'F', posLabel: '사고형 (Thinking)', negLabel: '감정형 (Feeling)' },
  JP: { pos: 'J', neg: 'P', posLabel: '판단형 (Judging)', negLabel: '인식형 (Perceiving)' },
  AT: { pos: 'A', neg: 'T', posLabel: '자기주도형 (Assertive)', negLabel: '신중형 (Turbulent)' }
};

const RESULT_AXIS_META = {
  EI: { title: '에너지 (Energy)', posName: '외향형 (E)', negName: '내향형 (I)', cls: 'axis-ei', color: '#6366F1' },
  SN: { title: '마인드 (Mind)', posName: '감각형 (S)', negName: '직관형 (N)', cls: 'axis-sn', color: '#8B5CF6' },
  TF: { title: '본성 (Nature)', posName: '사고형 (T)', negName: '감정형 (F)', cls: 'axis-tf', color: '#EC4899' },
  JP: { title: '전술 (Tactics)', posName: '판단형 (J)', negName: '인식형 (P)', cls: 'axis-jp', color: '#3B82F6' },
  AT: { title: '자아 (Identity)', posName: '자기주도형 (A)', negName: '신중형 (T)', cls: 'axis-at', color: '#A855F7' }
};

let lastRenderedLeans = { EI: 0, SN: 0, TF: 0, JP: 0, AT: 0 };

/* ------------------ AUTHENTIC 60 QUESTION BANK (IRT 2PL WEIGHTED MATRIX) ------------------ */
const MASTER_QUESTIONS = [
  // ===== E / I (12) =====
  { axis: 'EI', dir: 1, weight: 1.4, bias: 0.0, text: '새로운 사람들과 대화를 시작하는 것은 나에게 쉬운 일이다.' },
  { axis: 'EI', dir: -1, weight: 1.3, bias: -0.1, text: '혼자만의 시간을 가질 때 비로소 진정한 에너지가 재충전된다.' },
  { axis: 'EI', dir: 1, weight: 1.2, bias: 0.1, text: '여러 사람과 어울리는 자리에 있으면 기운과 활력이 솟아난다.' },
  { axis: 'EI', dir: -1, weight: 1.1, bias: 0.0, text: '전화를 거는 것보다 문자 메시지나 메일로 소통하는 편이 훨씬 편하다.' },
  { axis: 'EI', dir: 1, weight: 1.3, bias: 0.1, text: '모임이나 모르는 사람들 앞에서도 자신을 주저 없이 먼저 소개한다.' },
  { axis: 'EI', dir: -1, weight: 0.9, bias: 0.0, text: '생각을 충분히 정리하고 가다듬은 후에 비로소 말하는 편이다.' },
  { axis: 'EI', dir: 1, weight: 1.0, bias: 0.0, text: '사교 활동이나 대화 중심의 자유로운 분위기를 즐긴다.' },
  { axis: 'EI', dir: -1, weight: 1.2, bias: 0.1, text: '관심의 중심이 되는 것이 부담스럽고 조용히 관찰하는 쪽을 선호한다.' },
  { axis: 'EI', dir: 1, weight: 1.1, bias: 0.0, text: '넓고 다양한 인맥을 넓히고 유지하는 데 가치를 둔다.' },
  { axis: 'EI', dir: -1, weight: 1.0, bias: -0.1, text: '소수의 친밀한 사람들과 깊은 관계를 맺는 것을 선호한다.' },
  { axis: 'EI', dir: 1, weight: 1.0, bias: 0.1, text: '바쁜 주말에 여러 약속을 소화하는 것이 활기차다.' },
  { axis: 'EI', dir: -1, weight: 1.1, bias: 0.0, text: '집에서 조용히 취미 활동을 하며 휴식하는 주말이 최고다.' },

  // ===== S / N (12) =====
  { axis: 'SN', dir: 1, weight: 1.4, bias: 0.0, text: '이론이나 추상적인 가능성보다 검증된 사례와 현실적인 데이터를 신뢰한다.' },
  { axis: 'SN', dir: -1, weight: 1.3, bias: 0.1, text: '비현실적이지만 창의적이고 상상력이 풍부한 아이디어에 매료된다.' },
  { axis: 'SN', dir: 1, weight: 1.2, bias: 0.0, text: '지금 눈앞의 현실적 문제와 실질적 과제 해결에 우선 집중한다.' },
  { axis: 'SN', dir: -1, weight: 1.3, bias: -0.1, text: '겉으로 드러난 사실보다 숨겨진 의미와 행간을 읽어내려 노력한다.' },
  { axis: 'SN', dir: 1, weight: 1.0, bias: 0.0, text: '기존의 성공적인 매뉴얼과 정해진 절차를 따르는 것이 안전하다.' },
  { axis: 'SN', dir: -1, weight: 1.2, bias: 0.1, text: '"만약에..."로 시작하는 미래의 다양한 시나리오를 구상하는 즐거움이 크다.' },
  { axis: 'SN', dir: 1, weight: 1.1, bias: 0.0, text: '대화할 때 구체적인 사실과 세부적인 묘사를 주로 활용한다.' },
  { axis: 'SN', dir: -1, weight: 1.2, bias: 0.0, text: '대화할 때 비유, 은유, 그리고 큰 그림이나 통찰을 주로 활용한다.' },
  { axis: 'SN', dir: 1, weight: 1.0, bias: -0.1, text: '직접 경험해보지 않은 수사학적 이론보다 상식과 직접 체험을 신뢰한다.' },
  { axis: 'SN', dir: -1, weight: 1.1, bias: 0.1, text: '상상속 세계나 이상적인 개념에 깊이 몰입하곤 한다.' },
  { axis: 'SN', dir: 1, weight: 0.9, bias: 0.0, text: '실용적이고 당장 일상에 적용 가능한 지식을 배우는 것이 좋다.' },
  { axis: 'SN', dir: -1, weight: 1.1, bias: 0.0, text: '세상의 근본적인 원리와 철학적 탐구에 흥미를 느낀다.' },

  // ===== T / F (12) =====
  { axis: 'TF', dir: 1, weight: 1.4, bias: 0.0, text: '결정을 내릴 때 개인의 기분보다 객관적 인과관계와 논리를 우선시한다.' },
  { axis: 'TF', dir: -1, weight: 1.4, bias: 0.0, text: '누군가 고민을 털어놓으면 지적 해결책보다 공감과 감정 표현이 먼저다.' },
  { axis: 'TF', dir: 1, weight: 1.3, bias: 0.1, text: '비판을 받더라도 그 내용이 논리적으로 타당하다면 크게 상처받지 않는다.' },
  { axis: 'TF', dir: -1, weight: 1.2, bias: -0.1, text: '옳고 그름을 다투는 것보다 사람 사이의 화합과 평화를 지키는 것이 더 중요하다.' },
  { axis: 'TF', dir: 1, weight: 1.2, bias: 0.0, text: '원칙과 공정함을 지키는 것이 사적인 사정을 봐주는 것보다 선행되어야 한다.' },
  { axis: 'TF', dir: -1, weight: 1.1, bias: 0.0, text: '상대방의 기분이 나빠지지 않도록 조심스럽고 다정하게 돌려서 표현한다.' },
  { axis: 'TF', dir: 1, weight: 1.1, bias: 0.1, text: '논쟁이나 정당한 토론에서 이성적인 결론을 도출하는 정직함을 좋아한다.' },
  { axis: 'TF', dir: -1, weight: 1.2, bias: 0.0, text: '영화나 타인의 이야기에 깊이 감정 이입하여 마음이 울컥해지곤 한다.' },
  { axis: 'TF', dir: 1, weight: 1.3, bias: 0.0, text: '문제가 생겼을 때 공감보다는 원인 분석과 즉각적인 해결 방안을 떠올린다.' },
  { axis: 'TF', dir: -1, weight: 1.1, bias: 0.0, text: '결정이 주변 사람들에게 어떤 정서적 영향을 미칠지 가장 깊이 고민한다.' },
  { axis: 'TF', dir: 1, weight: 1.0, bias: 0.1, text: '냉철하고 유능하다는 평가가 따뜻하다는 평가보다 더 큰 자부심을 준다.' },
  { axis: 'TF', dir: -1, weight: 1.0, bias: -0.1, text: '친절하고 따뜻한 원만한 분위기 속에서 업무 효율도 높아진다고 믿는다.' },

  // ===== J / P (12) =====
  { axis: 'JP', dir: 1, weight: 1.4, bias: 0.0, text: '여행이나 과제를 시작하기 전에 상세한 정돈과 계획을 세워둔다.' },
  { axis: 'JP', dir: -1, weight: 1.3, bias: 0.1, text: '예상치 못한 돌발 상황에서도 즉흥적인 융통성으로 유연하게 대처한다.' },
  { axis: 'JP', dir: 1, weight: 1.3, bias: 0.0, text: '할 일 목록(To-Do List)을 작성하고 하나씩 완수하는 데 자부심을 느낀다.' },
  { axis: 'JP', dir: -1, weight: 1.2, bias: -0.1, text: '정해진 틀에 얽매이기보다 당일의 기분과 흐름에 따라 자유롭게 움직인다.' },
  { axis: 'JP', dir: 1, weight: 1.1, bias: 0.0, text: '방이나 파일, 업무 환경을 항상 체계적으로 정돈해 둔다.' },
  { axis: 'JP', dir: -1, weight: 1.2, bias: 0.1, text: '마감 기한이 임박했을 때 비로소 최고 수준의 집중력과 에너지가 발휘된다.' },
  { axis: 'JP', dir: 1, weight: 1.2, bias: 0.0, text: '일의 시작 전 명확한 마감 시한과 단계별 일정을 수립해 둔다.' },
  { axis: 'JP', dir: -1, weight: 1.1, bias: 0.0, text: '결정을 서둘러 내리지 않고 마지막 순간까지 다양한 가능성을 열어둔다.' },
  { axis: 'JP', dir: 1, weight: 1.0, bias: 0.1, text: '약속 시간에 여유롭게 도착하며 즉흥적인 일정 변경을 좋아하지 않는다.' },
  { axis: 'JP', dir: -1, weight: 1.0, bias: -0.1, text: '갑작스러운 번개 모임이나 변경된 제안에 즐겁게 응하는 편이다.' },
  { axis: 'JP', dir: 1, weight: 1.1, bias: 0.0, text: '맡은 일은 마감 훨씬 전에 여유를 두고 깔끔하게 마무리해 놓는다.' },
  { axis: 'JP', dir: -1, weight: 1.0, bias: 0.1, text: '미리 짜인 빽빽한 일정표를 보면 답답함과 제약을 느낀다.' },

  // ===== A / T (Identity 12) =====
  { axis: 'AT', dir: 1, weight: 1.3, bias: 0.0, text: '지나간 실수나 실패에 대해 길게 아쉬워하거나 집착하지 않는다.' },
  { axis: 'AT', dir: -1, weight: 1.3, bias: 0.1, text: '타인의 시선이나 나에 대한 평가에 신경이 쓰이고 자주 걱정하곤 한다.' },
  { axis: 'AT', dir: 1, weight: 1.4, bias: 0.0, text: '정서적으로 평온하고 스트레스 상황에서도 쉽게 흔들리지 않는다.' },
  { axis: 'AT', dir: -1, weight: 1.2, bias: 0.0, text: '스스로의 능력에 대해 완벽주의적 불안을 느껴 자기검열을 자주 한다.' },
  { axis: 'AT', dir: 1, weight: 1.2, bias: 0.1, text: '자신의 결정에 대해 확신을 가지며 타인의 비판에 흔들림이 적다.' },
  { axis: 'AT', dir: -1, weight: 1.1, bias: 0.0, text: '작은 일에도 감정의 기복이 있거나 예민하게 반응할 때가 있다.' },
  { axis: 'AT', dir: 1, weight: 1.1, bias: 0.0, text: '새로운 도전에 직면해도 잘해낼 것이라는 자신감이 먼저 든다.' },
  { axis: 'AT', dir: -1, weight: 1.0, bias: -0.1, text: '상황이 잘못되면 내 탓이 아닐까 지레 염려하는 경향이 있다.' },
  { axis: 'AT', dir: 1, weight: 1.0, bias: 0.0, text: '과거의 일보다 현재와 미래의 건설적인 해결책에 집중한다.' },
  { axis: 'AT', dir: -1, weight: 1.1, bias: 0.1, text: '스트레스를 받으면 몸과 마음에 피로감이 즉각적으로 나타난다.' },
  { axis: 'AT', dir: 1, weight: 1.0, bias: 0.0, text: '스스로에 대해 만족하며 다른 사람과 나를 비교하지 않는다.' },
  { axis: 'AT', dir: -1, weight: 1.0, bias: 0.0, text: '목표를 이룬 후에도 더 잘할 수 있었는데 하는 아쉬움이 크게 남는다.' }
];

/* ------------------ COMPLETE 16 MBTI DATA DICTIONARY ------------------ */
const MBTI_DICTIONARY = {
  ISTJ: {
    title: '청렴결백한 원칙주의 관리자',
    group: 'SJ',
    keywords: ['#원칙주의', '#책임감', '#체계적', '#현실적', '#신뢰성'],
    desc: '약속과 원칙을 목숨처럼 여기며 맡은 바 책임을 묵묵히 완수하는 현실주의자입니다. 체계적인 정리정돈과 검증된 절차를 선호하며 주변 사람들에게 두터운 신뢰를 얻습니다.',
    cognitive: {
      stack: ['주기능: 내향 감각 (Si)', '부기능: 외향 사고 (Te)', '3차기능: 내향 감정 (Fi)', '열등기능: 외향 직관 (Ne)'],
      ratings: { Si: 95, Te: 85, Fi: 50, Ne: 30 }
    },
    strengths: ['약속과 계약을 완벽히 이행하는 압도적 신뢰감', '체계적이고 정밀한 업무 및 데이터 처리 능력', '위기 상황에서도 냉정함을 잃지 않는 강한 책임감', '규율과 절차를 지켜 조직의 질서를 유지함', '불확실성에 현혹되지 않고 구체적 사실에 집중함'],
    growth: ['갑작스러운 변화나 계획 변경 시 유연한 태도 기르기', '타인의 사정이나 정서적 어려움에 공감 표현 늘리기', '새로운 아이디어나 비정형 방식에 마음을 열기', '완벽주의로 인한 과도한 스트레스 경계하기', '자신의 감정과 피로를 주변에 솔직하게 털어놓기'],
    romance: '책임감 있고 변함없는 헌신적인 사랑을 제공합니다. 화려한 이벤트보다 행동으로 보여주는 확실한 신뢰와 일상의 소소한 배려를 중시합니다.',
    romanceTips: '감정적인 대화 상황에서 조언보다는 상대의 기분을 먼저 보듬어주는 공감 반응을 보이면 관계가 한층 깊어집니다.',
    careerJobs: ['회계사/세무사', '데이터 분석가', '공무원/행정관', '법률 전문가', '프로젝트 매니저', '품질 관리자'],
    careerStyle: '명확한 지침과 안정된 환경에서 독립적으로 데이터와 과제를 정확히 처리할 때 가장 높은 성과를 냅니다.',
    stressCauses: '원칙이 무시되거나 부조리한 업무 지시, 갑작스러운 일제 변경 및 유유부단한 협업 구조.',
    stressRemedy: '혼자만의 조용한 공간에서 계획을 재정비하고 혼자만의 정갈한 휴식 취하기.',
    bestMatch: 'ESFP, ESTP',
    worstMatch: 'ENFP, ENTP'
  },
  ISFJ: {
    title: '성실하고 따뜻한 수호자',
    group: 'SJ',
    keywords: ['#헌신적', '#세심함', '#배려심', '#안정성', '#책임감'],
    desc: '소중한 사람들을 세심하게 보살피고 묵묵히 제 역할을 다하는 수호자입니다. 타인의 필요를 뛰어난 관찰력으로 파악하고 안정적인 조화를 만드는 데 기여합니다.',
    cognitive: {
      stack: ['주기능: 내향 감각 (Si)', '부기능: 외향 감정 (Fe)', '3차기능: 내향 사고 (Ti)', '열등기능: 외향 직관 (Ne)'],
      ratings: { Si: 92, Fe: 88, Ti: 55, Ne: 35 }
    },
    strengths: ['타인의 니즈와 세부사항을 잘 챙기는 세심함', '따뜻하고 솔선수범하는 헌신적인 태도', '조직과 가정 내 평화와 조화를 유지하는 포용력', '맡은 과제를 끝까지 깔끔하게 처리하는 성실성', '오랜 신뢰 관계를 귀중히 지켜내는 굳건함'],
    growth: ['자신의 필요와 요구사항도 당당하게 주장하기', '거절하기 힘든 상황에서 솔직하게 거절하는 연습', '타인의 평가와 비판을 지나치게 개인화하지 않기', '스스로의 건강과 멘탈을 챙기는 시간 확보하기', '과거의 상처를 내려놓고 새로운 변화 시도하기'],
    romance: '상대방의 세세한 취향을 기억하고 챙겨주는 다정한 애정 표현가입니다. 안정적이고 확고한 미래를 함께 설계하는 연애를 지향합니다.',
    romanceTips: '자신의 서운함이나 요구사항을 혼자 속으로 삭이지 말고 부드럽게 표현하는 대화가 필요합니다.',
    careerJobs: ['간호사/보건의료인', '초등교사/보육교사', '사회복지사', '인사(HR) 담당자', '고객만족 관리자', '행정 지원가'],
    careerStyle: '타인을 도울 수 있고 규칙이 정립된 안정된 공간에서 꼼꼼하게 업무를 수행할 때 빛납니다.',
    stressCauses: '타인 간의 대립과 갈등, 감사함을 모르는 배은망덕함, 무분별한 변화 요구.',
    stressRemedy: '따뜻한 차 한 잔과 함께 편안한 집에서 소소한 취미에 몰입하기.',
    bestMatch: 'ESTP, ESFP',
    worstMatch: 'ENTP, ENFP'
  },
  INFJ: {
    title: '통찰력 있는 통섭적 조언자',
    group: 'NF',
    keywords: ['#통찰력', '#이상주의', '#깊은공감', '#신념', '#비전'],
    desc: '사람과 세상의 본질을 깊이 들여다보는 통찰력과 확고한 가치관을 지닌 조용한 이상가입니다. 진정성 있는 인류애와 신념을 바탕으로 더 나은 세상을 만듭니다.',
    cognitive: {
      stack: ['주기능: 내향 직관 (Ni)', '부기능: 외향 감정 (Fe)', '3차기능: 내향 사고 (Ti)', '열등기능: 외향 감각 (Se)'],
      ratings: { Ni: 96, Fe: 86, Ti: 60, Se: 32 }
    },
    strengths: ['복잡한 상황의 이면과 미래 방향을 읽는 통찰', '타인의 감정을 깊이 헤아리는 뛰어난 공감 능력', '자신이 믿는 가치를 향한 흔들림 없는 신념', '독창적이고 가치 중심적인 사고와 비전 제공', '소수의 사람들과 맺는 진정성 넘치는 유대감'],
    growth: ['지나친 완벽주의와 높은 기대치 완화하기', '혼자만의 생각에 갇히지 말고 현실적인 행동 개시', '타인의 에너지를 흡수해 번아웃되지 않도록 경계', '비판을 받을 때 개인적 공격으로 받아들이지 않기', '자신의 피로를 감추지 말고 쉴 수 있도록 허용하기'],
    romance: '영혼의 깊은 대화와 정신적 교감을 나누는 진실한 사랑을 추구합니다. 상대의 잠재력을 이끌어내고 성장을 진심으로 응원합니다.',
    romanceTips: '혼자만의 충전 시간이 필요할 때는 상대방에게 사전에 친절하게 양해를 구하는 것이 좋습니다.',
    careerJobs: ['심리상담사', '작가/칼럼니스트', '철학자/연구원', '커리어 코치', '기획자/비전가', '비영리 단체 리더'],
    careerStyle: '자신의 가치관과 부합하고 사람들에게 긍정적 영감을 줄 수 있는 조용한 기획 환경을 선호합니다.',
    stressCauses: '세속적 가치의 강요, 진정성 결여, 소음과 과도한 감각 자극, 신념의 훼손.',
    stressRemedy: '자연 속에서 산책하거나 일기를 쓰며 정신적 정적을 되찾기.',
    bestMatch: 'ENFP, ENTP',
    worstMatch: 'ESTP, ESFP'
  },
  INTJ: {
    title: '용의주도한 전략적 설계자',
    group: 'NT',
    keywords: ['#전략가', '#독립적', '#분석력', '#효율성', '#장기비전'],
    desc: '독창적인 비전과 그것을 실현할 엄밀한 시스템을 설계하는 장기 전략가입니다. 독립적인 사고와 높은 지적 기준을 바탕으로 끊임없이 효율을 추구합니다.',
    cognitive: {
      stack: ['주기능: 내향 직관 (Ni)', '부기능: 외향 사고 (Te)', '3차기능: 내향 감정 (Fi)', '열등기능: 외향 감각 (Se)'],
      ratings: { Ni: 98, Te: 88, Fi: 45, Se: 28 }
    },
    strengths: ['거대한 시스템의 허점을 간파하고 개선하는 능력', '논리적이고 치밀한 장기 전략 수립 및 집행력', '타인의 시선에 휘둘리지 않는 독립적 사고', '높은 지적 호기심과 탁월한 분석적 통찰', '목표를 달성해내는 강인한 집념과 실행력'],
    growth: ['비효율적인 타인의 행동에도 감정적 공감 여지 주기', '완벽한 시스템 구상보다 빠르게 시도하는 유연성', '팀원들과의 협업 시 친절하고 부드러운 소통 연습', '자신의 신체적 감각과 건강 신호 챙기기', '지적 오만함이나 타인을 평가하려는 태도 경계'],
    romance: '지적 자극과 성장을 함께 도모하는 파트너십 형태의 지적인 연애를 좋아합니다. 감정적 어리광보다는 서포트와 존중을 표현합니다.',
    romanceTips: '감정 표현이 서툴 수 있으므로 가끔은 말로 솔직한 애정을 직설적으로 들려주면 상대가 감동합니다.',
    careerJobs: ['전략 컨설턴트', '소프트웨어 아키텍트', '투자 분석가', '연구원/과학자', '경영 기획자', '데이터 과학자'],
    careerStyle: '자율권이 보장되고 논리적이고 지적인 도전을 마음껏 펼칠 수 있는 환경에서 최상의 퍼포먼스를 냅니다.',
    stressCauses: '비효율적인 수직 구조, 근거 없는 감정적 주장, 무능함과 비논리성.',
    stressRemedy: '복잡한 문제를 체계적으로 정리하거나 혼자만의 프로젝트에 몰입하기.',
    bestMatch: 'ENFP, ENTP',
    worstMatch: 'ESFP, ESTP'
  },

  ISTP: {
    title: '만능 재주꾼 만능 해결사',
    group: 'SP',
    keywords: ['#실용주의', '#위기대처', '#분석력', '#자유로움', '#임기응변'],
    desc: '손과 도구를 다루며 원리를 파악하는 데 뛰어나고, 문제가 발생하면 임기응변으로 즉각 해결하는 실용적인 만능 해결사입니다.',
    cognitive: {
      stack: ['주기능: 내향 사고 (Ti)', '부기능: 외향 감각 (Se)', '3차기능: 내향 직관 (Ni)', '열등기능: 외향 감정 (Fe)'],
      ratings: { Ti: 94, Se: 88, Ni: 52, Fe: 30 }
    },
    strengths: ['위기 상황에서 빛을 발하는 냉철한 순발력', '복잡한 기계나 시스템 원리를 빠르게 파악', '현실적이고 극도로 효율적인 문제 해결', '불필요한 과장에 휘둘리지 않는 침착함', '자유롭고 융통성 있는 대처 능력'],
    growth: ['장기적인 계획 수립과 지속적인 실행력 보완', '타인의 감정 반응에 관심과 배려 기울이기', '갑자기 잠수타는 습관이나 무관심해지는 경향 경계', '규칙과 제약이 있는 환경에서도 최소한 협조하기', '감정을 유연하게 말로 전달해 보는 연습'],
    romance: '구속받지 않고 서로의 개인 공간을 존중하는 쿨하고 솔직한 연애를 선호합니다. 말보다는 행동과 함께하는 액티비티로 마음을 표합니다.',
    romanceTips: '상대방이 정서적 교감을 원할 때는 논리적 대안 제시를 잠시 멈추고 묵묵히 들어주는 태도가 호감을 줍니다.',
    careerJobs: ['엔지니어/메카닉', '응급구조사/소방관', '네트워크 관리자', '데이터베이스 관리자', '비행조종사', '스포츠 선수'],
    careerStyle: '직접 부딪혀 문제를 해결할 수 있는 현장 중심 및 자유로운 연구 스팟을 선호합니다.',
    stressCauses: '감정적인 떼쓰기, 빡빡한 통제와 구속, 과도한 잔소리와 지루한 이론적 잔소리.',
    stressRemedy: '드라이브, 스포티한 운동, 혹은 손으로 뭔가를 조립하고 다루기.',
    bestMatch: 'ESFJ, ESTJ',
    worstMatch: 'ENFJ, INFJ'
  },
  ISFP: {
    title: '호기심 많은 조용한 예술가',
    group: 'SP',
    keywords: ['#심미안', '#온화함', '#자유로운영혼', '#현재집중', '#겸손함'],
    desc: '자신만의 다정한 미적 감각과 온화한 성품으로 순간순간의 감각적 아름다움을 즐기는 예술가 타입입니다. 타인을 온전히 존중합니다.',
    cognitive: {
      stack: ['주기능: 내향 감정 (Fi)', '부기능: 외향 감각 (Se)', '3차기능: 내향 직관 (Ni)', '열등기능: 외향 사고 (Te)'],
      ratings: { Fi: 94, Se: 86, Ni: 55, Te: 32 }
    },
    strengths: ['섬세한 감수성과 뛰어난 심미적 감각', '타인의 고유함을 있는 그대로 받아들이는 포용력', '현재 상황에 맞추어 유연하게 적응하는 능력', '따뜻하고 친근하며 다정한 사람 매력', '자신의 내면 가치에 충실한 진정성'],
    growth: ['갈등 상황을 피하려고만 하지 말고 마주하기', '비판을 받을 때 개인적 공격으로 과하게 슬퍼하지 않기', '자신의 성과나 매력을 당당히 드러내기', '장기적인 재정이나 목표 관리 체계 갖추기', '할 일을 미루는 습관 개선하기'],
    romance: '상대방에게 조용하지만 지극정성으로 마음을 내어주는 다정한 로맨티스트입니다. 소소한 데이트 속 감성적인 순간들을 아낍니다.',
    romanceTips: '불만이 있을 때 꾹 참고 삐치기보다 원하는 바를 명확한 언어로 소통해야 오해가 생기지 않습니다.',
    careerJobs: ['시각 디자이너/일러스트레이터', '패션 스타일리스트', '사진작가', '수의사/동물케어', '플로리스트', '음악가'],
    careerStyle: '자율적인 창의성이 보장되고 조용하고 감성적인 보람을 느낄 수 있는 공간에서 업무 집중도가 높아집니다.',
    stressCauses: '비인격적인 비판, 무례함, 지나치게 엄격한 규율과 경쟁 압박.',
    stressRemedy: '음악을 들으며 산책하거나 감성적인 예술 공간이나 카페 방문하기.',
    bestMatch: 'ESTJ, ENTJ',
    worstMatch: 'ENTJ, INTJ'
  },
  INFP: {
    title: '열정적인 조용한 중재자',
    group: 'NF',
    keywords: ['#이상주의', '#깊은감성', '#상상력', '#진정성', '#낭만적'],
    desc: '내면의 신념과 이상을 소중히 품고 사는 신중하고 낭만적인 사색가입니다. 타인의 잠재력과 아픔에 공감하며 진정성 있는 삶을 원합니다.',
    cognitive: {
      stack: ['주기능: 내향 감정 (Fi)', '부기능: 외향 직관 (Ne)', '3차기능: 내향 감각 (Si)', '열등기능: 외향 사고 (Te)'],
      ratings: { Fi: 96, Ne: 88, Si: 50, Te: 28 }
    },
    strengths: ['깊은 감수성과 상상력, 창의적인 글쓰기 능력', '타인의 아픔에 진심으로 다가가는 아량', '자신만의 철학과 신념에 기반한 진정성', '독창적이고 독특한 관점을 제시함', '타인의 성장을 응원하는 수용력'],
    growth: ['이상에 머물지 말고 작고 구체적인 실행에 옮기기', '비판이나 거절을 너무 상처로 받아들이지 않기', '현실적인 마감 기한과 시간 관리 준수하기', '우울감에 빠져 자신을 고립시키지 않기', '논리적인 주장 정리 능력을 길러 자기보호하기'],
    romance: '영화 같은 낭만적인 사랑과 내면의 깊은 교감을 꿈꾸는 낭만주의자입니다. 파트너에게 헌신적이며 상대의 행복을 진심으로 기뻐합니다.',
    romanceTips: '현실과 상상의 갭에서 실망하기보다 파트너의 있는 그대로의 모습도 인정하는 넉넉함이 필요합니다.',
    careerJobs: ['소설가/시인', '콘텐츠 크리에이터', '번역가', '심리치료사', '예술가', '인권/환경 운동가'],
    careerStyle: '자신의 가치관과 일치하고 자율성과 독창성이 적극 발휘되는 조용한 업무 환경을 원합니다.',
    stressCauses: '가치관 무시, 냉혹한 실리주의, 삭막한 경쟁 분위기, 영혼 없는 반복 업무.',
    stressRemedy: '좋아하는 책이나 음악에 몰입하고 혼자만의 다락방 같은 공간에서 재충전하기.',
    bestMatch: 'ENFJ, ENTJ',
    worstMatch: 'ESTJ, ISTJ'
  },
  INTP: {
    title: '아이디어 넘치는 논리적 사색가',
    group: 'NT',
    keywords: ['#논리적', '#지적호기심', '#창의적', '#분석가', '#지적독립'],
    desc: '세상의 구조와 이치를 파헤치며 끊임없이 질문을 던지는 지적 호기심의 소유자입니다. 독창적인 지적 모델과 이론 탐구를 즐깁니다.',
    cognitive: {
      stack: ['주기능: 내향 사고 (Ti)', '부기능: 외향 직관 (Ne)', '3차기능: 내향 감각 (Si)', '열등기능: 외향 감정 (Fe)'],
      ratings: { Ti: 98, Ne: 90, Si: 48, Fe: 25 }
    },
    strengths: ['복잡한 비논리를 철저하게 분석해내는 지성', '틀에 얽매이지 않는 독창적이고 창의적인 아이디어', '지식을 향한 탐구열과 객관적 인사이트', '감정에 휩쓸리지 않는 이성적 판단력', '새로운 개념과 가설을 빠르게 습득함'],
    growth: ['아이디어를 생각에만 남겨두지 말고 끝까지 완성하기', '타인과의 감정적 소통과 배려 기술 연마하기', '일상적인 시시콜콜한 과제나 마감 챙기기', '타인의 논리적 오류를 지적할 때 유연하게 전달', '사회적 예의와 관계 유지 활동에 조금 더 관심 두기'],
    romance: '지적인 대화가 통하고 서로의 자유를 보장해주는 연애를 좋아합니다. 솔직하고 비꼬지 않는 단순 명쾌한 관계를 선호합니다.',
    romanceTips: '상대방이 감정적인 위로를 원할 때 따지거나 분석하려 들기보다 "그랬구나"하고 토닥여주는 연습이 효과적입니다.',
    careerJobs: ['AI/데이터 연구원', '컴퓨터 프로그래머', '이론 물리학자/수학자', '철학 연구원', '시스템 분석가', '게임 디자이너'],
    careerStyle: '자율적인 지적 탐구가 가능하고 윗사람의 깐깐한 간섭이 없는 연구 개발 환경에서 역량이 터집니다.',
    stressCauses: '비논리적인 주장, 시시콜콜한 행정 절차, 감정적인 억지 조율, 지적 제약.',
    stressRemedy: '새로운 정보나 흥미로운 주제에 몰입하거나 혼자 게임 및 탐색에 빠지기.',
    bestMatch: 'ENTJ, ESTJ',
    worstMatch: 'ESFJ, ENFJ'
  },

  ESTP: {
    title: '모험을 즐기는 수완 좋은 사업가',
    group: 'SP',
    keywords: ['#실전형', '#스릴선호', '#순발력', '#사교적', '#위기극복'],
    desc: '지금 이 순간에 집중하며 직감적이고 빠르게 스릴을 즐기는 에너제틱한 실전형 인물입니다. 위기 속에서 담대하게 기회를 잡아냅니다.',
    cognitive: {
      stack: ['주기능: 외향 감각 (Se)', '부기능: 내향 사고 (Ti)', '3차기능: 외향 직관 (Fe)', '열등기능: 내향 직관 (Ni)'],
      ratings: { Se: 96, Ti: 86, Fe: 58, Ni: 30 }
    },
    strengths: ['즉각적인 행동력과 탁월한 현장 적응력', '직관적인 기회 포착 및 대담한 추진력', '에너지 넘치고 사람들을 끌어당기는 사교성', '위기 대처 시 흔들림 없는 강심장', '실용적이고 감각적인 문제 해결력'],
    growth: ['충동적인 위험 감수 전에 장기적 파급력 고려하기', '지루하고 반복적인 과제도 진득하게 끝마치기', '타인의 감정적 내면 깊은 소리에 귀 기울이기', '규칙과 법률의 테두리를 존중하기', '장기 재정 및 비전에 대해 정기적으로 계획 수립'],
    romance: '화려하고 다채로운 데이트를 즐기는 활동적인 연애가입니다. 유쾌하고 시원시원한 성격으로 연인을 늘 즐겁게 해줍니다.',
    romanceTips: '깊고 진지한 대화나 미래 이야기를 피하지 말고 정직하게 마주하는 연애가 깊이를 더해줍니다.',
    careerJobs: ['창업가/사업가', '영업 이사', '투자 트레이더', '경찰/형사', '이벤트 기획자', '응급의학과 의사'],
    careerStyle: '동적이고 실시간 스릴과 결과를 경험할 수 있는 활력 넘치는 현장 직무를 좋아합니다.',
    stressCauses: '움직임의 제한, 끝없는 지루한 이론 교육, 까다로운 절차와 서류 작업.',
    stressRemedy: '격렬한 아웃도어 스포츠나 신나는 파티, 유쾌한 소통으로 스트레스 날리기.',
    bestMatch: 'ISFJ, ISTJ',
    worstMatch: 'INFJ, INTJ'
  },
  ESFP: {
    title: '자유로운 영혼의 연예인',
    group: 'SP',
    keywords: ['#분위기메이커', '#긍정적', '#사교성', '#현재의즐거움', '#친화력'],
    desc: '주변 사람들에게 미소와 활력을 불어넣고 현재 순간의 즐거움을 맘껏 만끽하는 분위기 메이커입니다. 다정함과 친화력이 최고입니다.',
    cognitive: {
      stack: ['주기능: 외향 감각 (Se)', '부기능: 내향 감정 (Fi)', '3차기능: 외향 사고 (Te)', '열등기능: 내향 직관 (Ni)'],
      ratings: { Se: 95, Fi: 88, Te: 56, Ni: 32 }
    },
    strengths: ['사람들을 매료시키는 압도적 친화력과 긍정 에너지', '현재 순간을 최대로 즐기고 맛보는 감각 능력', '다정다감하고 인간미 넘치는 공감 태도', '무대 체질이며 타인의 기분을 북돋아 줌', '유연하고 미적인 센스가 뛰어남'],
    growth: ['충동 소비나 감정적 지출 관리에 신경 쓰기', '진지한 논의나 미래 비전에 미리 대비하기', '비판을 받을 때 감정적으로 서운해하지 않기', '혼자 있는 시간과 고독을 견디는 힘 기르기', '시작한 과제를 끝까지 완수하는 책임감 증진'],
    romance: '매 순간을 신나고 서프라이즈로 채워주는 서글서글한 연인입니다. 감정 표현에 숨김이 없으며 파트너에게 듬뿍 애정을 표현합니다.',
    romanceTips: '갈등이 생겼을 때 피하거나 기분 전환으로 때우려 하지 말고 차분히 대화로 풀어나가는 노력이 필요합니다.',
    careerJobs: ['연예인/MC', '이벤트 디렉터', '여행 가이드', '항공 승무원', '헬스 트레이너', '뷰티 크리에이터'],
    careerStyle: '사람들과 활발히 교류하고 생동감 넘치는 연출이 가능한 자유로운 환경을 선호합니다.',
    stressRemedy: '친한 친구들을 불러 맛있는 음식과 함께 실컷 수다 떨고 놀기.',
    bestMatch: 'ISTJ, ISFJ',
    worstMatch: 'INTJ, INFJ'
  },
  ESTJ: {
    title: '엄격한 관리자',
    group: 'SJ',
    keywords: ['#체계성', '#리더십', '#원칙주의', '#실행력', '#책임감'],
    desc: '사물과 사람을 관리하는 데 타의 추종을 불허하는 뛰어난 실천력과 규칙을 자랑하는 엄격한 관리자입니다.',
    cognitive: {
      stack: ['주기능: 외향 사고 (Te)', '부기능: 내향 감각 (Si)', '3차기능: 외향 직관 (Ne)', '열등기능: 내향 감정 (Fi)'],
      ratings: { Te: 96, Si: 89, Ne: 52, Fi: 30 }
    },
    strengths: ['명확한 원칙과 체계적인 추진력', '약속과 마감 기한을 철저하게 지키는 성실함', '조직의 목표 달성을 끌어내는 리더십', '현실적이고 논리적인 판단력', '책임감이 강하며 흔들림 없음'],
    growth: ['타인의 정서적 어려움이나 사정을 헤아리기', '융통성을 갖고 다채로운 방식 수용하기', '과도한 지적이나 통제 욕구 완화하기', '자신의 감정 상태도 돌아보며 쉬어가기'],
    romance: '헌신적이고 마감이 명확하며 상대에게 든든함을 주는 파트너입니다. 약속과 책임을 중시합니다.',
    romanceTips: '직설적인 조언보다는 상대의 기분을 감안한 다정한 한마디를 보태보세요.',
    careerJobs: ['경영인/CEO', '프로젝트 매니저', '군인/경찰관', '재무 관리사', '행정 공무원', '법률가'],
    careerStyle: '권한과 책임이 명확히 주어지고 성과가 객관적 지표로 드러나는 서열과 규칙의 조직을 잘 이끕니다.',
    stressCauses: '무질서, 게으름, 약속 어김, 우유부단함과 유유자적함.',
    stressRemedy: '주변 청소와 정리를 깔끔하게 마친 뒤 운동으로 땀 흘리기.',
    bestMatch: 'ISFP, ISTP',
    worstMatch: 'INFP, INTP'
  },
  ENFP: {
    title: '재기발랄한 열정적 활동가',
    group: 'NF',
    keywords: ['#열정폭발', '#창의력', '#아이디어', '#친화력', '#가능성'],
    desc: '새로운 가능성에 눈을 반짝이며 무궁무진한 아이디어와 열정으로 사람들에게 영감을 전하는 자유로운 활동가입니다.',
    cognitive: {
      stack: ['주기능: 외향 직관 (Ne)', '부기능: 내향 감정 (Fi)', '3차기능: 외향 사고 (Te)', '열등기능: 내향 감각 (Si)'],
      ratings: { Ne: 98, Fi: 90, Te: 62, Si: 35 }
    },
    strengths: ['끊임없이 샘솟는 독창적이고 창의적인 아이디어', '타인의 마음을 열게 하는 따뜻한 친화력', '새로운 시도에 망설임 없는 도전 정신과 열정', '타인의 잠재력과 가치를 크게 치켜세움', '뛰어난 언변과 영감을 주는 설득력'],
    growth: ['벌려놓은 일을 끝까지 마감하는 디테일과 마무리', '감정 기복에 따라 일의 기복이 심해지는 현상 제어', '세부적인 규칙이나 현실적 제약 조건 미리 체크', '모든 이에게 좋은 사람이 되려는 집착 줄이기', '지나친 공상보다 현실적인 목표 단계 설정하기'],
    romance: '상대방에게 깊은 관심과 다채로운 즐거움을 선물하는 사랑꾼입니다. 정서적 신뢰와 지적인 대화가 교차하는 열정적인 연애를 좋아합니다.',
    romanceTips: '금세 흥미가 식거나 새로운 것에 눈을 돌리지 않도록 소중한 일상 관계의 가치를 지키는 노력이 훌륭합니다.',
    careerJobs: ['마케터/기획자', '홍보(PR) 전문가', '크리에이티브 디렉터', '방송 PD', '카운슬러', '창업 기획가'],
    careerStyle: '아이디어를 마음껏 내고 정형화되지 않은 창의적 프로젝트 팀에서 빛이 납니다.',
    stressCauses: '반복적인 규율, 아이디어 억압, 비인격적인 대우, 외로움.',
    stressRemedy: '새로운 곳으로의 무작정 여행이나 친한 이들과 열정적인 대화 나누기.',
    bestMatch: 'INTJ, INFJ',
    worstMatch: 'ISTJ, ISFJ'
  },
  ENTP: {
    title: '뜨거운 논쟁을 즐기는 독창적 변론가',
    group: 'NT',
    keywords: ['#논쟁가', '#독창성', '#순발력', '#고정관념깨기', '#지적자극'],
    desc: '기존의 틀에 과감히 질문을 던지며 지적 자극과 고정관념의 파괴를 즐기는 창의적인 변론가입니다. 재치 있는 언변과 순발력이 뛰어납니다.',
    cognitive: {
      stack: ['주기능: 외향 직관 (Ne)', '부기능: 내향 사고 (Ti)', '3차기능: 외향 감정 (Fe)', '열등기능: 내향 감각 (Si)'],
      ratings: { Ne: 98, Ti: 90, Fe: 60, Si: 30 }
    },
    strengths: ['고정관념을 뛰어넘는 비범한 아이디어 발상', '어떤 주제로든 즉석에서 이끌어내는 압도적 설득력', '지적 호기심과 빠른 상황 이해 능력', '실패를 두려워하지 않고 새로운 도전을 즐김', '복잡한 문제의 허점을 단번에 찾아냄'],
    growth: ['논쟁을 위한 논쟁으로 상대방에게 상처 주지 않기', '시작한 프로젝트를 중간에 던지지 말고 완수하기', '타인의 감정선과 민감한 주제에 배려 갖추기', '시시콜콜한 규칙이라도 최소한 이행하기', '경청하는 태도와 참을성 기르기'],
    romance: '지적인 대결과 장난기 넘치는 티키타카를 즐기는 재치 있는 파트너입니다. 연인에게 늘 지루할 틈 없는 신선함을 선사합니다.',
    romanceTips: '맞다 틀리다를 다투기보다 가끔은 연인의 기분을 무조건 편들어주는 스윗함이 연애를 핑크빛으로 만듭니다.',
    careerJobs: ['변호사/조율사', '스타트업 대표', '전략 컨설턴트', '정치학자', '기획자', '브랜드 디렉터'],
    careerStyle: '자유롭게 토론하고 혁신적인 비즈니스 모델을 구상할 수 있는 개방적 무대가 적합합니다.',
    stressCauses: '멍청하고 답답한 관료주의, 단순 반복 노동, 자유로운 발언의 통제.',
    stressRemedy: '새로운 기술이나 지식 브레인스토밍하기, 마인드 맵 그리기.',
    bestMatch: 'INFJ, INTJ',
    worstMatch: 'ISFJ, ISTJ'
  },

  ESTJ: {
    title: '엄격한 체계적인 리더형 경영자',
    group: 'SJ',
    keywords: ['#리더십', '#추진력', '#결단력', '#체계적', '#명확함'],
    desc: '명확한 기준과 철저한 질서로 목표를 향해 조직을 강력하게 이끄는 대표적인 리더형 인물입니다. 결단력과 강력한 실천력이 남다릅니다.',
    cognitive: {
      stack: ['주기능: 외향 사고 (Te)', '부기능: 내향 감각 (Si)', '3차기능: 외향 직관 (Ne)', '열등기능: 내향 감정 (Fi)'],
      ratings: { Te: 96, Si: 88, Ne: 55, Fi: 30 }
    },
    strengths: ['목표 달성을 향한 압도적인 추진력과 지도력', '체계적인 공정 및 자원 배치 능력', '솔직하고 명확한 의사결정과 결단력', '강한 책임감과 약속 이행', '비효율을 제거하고 시스템을 정립함'],
    growth: ['타인의 방식이나 다른 의견에도 귀 기울이는 유연함', '과정 속에서 팀원들의 정서적 피로도 함께 살피기', '지나치게 직설적인 표현으로 상처 주지 않기', '새로운 아이디어나 비정형화된 시도 수용하기', '스스로의 과도한 작업량을 조절하기'],
    romance: '책임감 넘치고 의지할 수 있는 든든한 연인입니다. 데이트 동선이나 안정된 미래 조율을 주도적으로 챙기며 직진합니다.',
    romanceTips: '연인이 고민을 털어놓을 때 가르치려 들거나 지적하기보다 따뜻하게 맞아주는 감정 반응이 사랑받습니다.',
    careerJobs: ['CEO/경영진', '프로젝트 총괄 디렉터', '군인/경찰 간부', '공장장/생산관리자', '은행원/금융지점장', '법원 행정관'],
    careerStyle: '권한과 책임이 명확히 주어지고 성과가 객관적 지표로 드러나는 서열과 규칙의 조직을 잘 이끕니다.',
    stressCauses: '무질서, 게으름, 약속 어김, 우유부단함과 유유자적함.',
    stressRemedy: '주변 청소와 정리를 깔끔하게 마친 뒤 운동으로 땀 흘리기.',
    bestMatch: 'ISFP, ISTP',
    worstMatch: 'INFP, INTP'
  },
  ESFJ: {
    title: '사교적인 친절한 외교관',
    group: 'SJ',
    keywords: ['#친절함', '#사교성', '#조화', '#배려심', '#인기인'],
    desc: '주변 사람들의 기분을 살피고 따뜻한 조화를 만들어내는 사교계의 외교관입니다. 타인에게 호의를 베풀며 공동체 안에서 보람을 느낍니다.',
    cognitive: {
      stack: ['주기능: 외향 감정 (Fe)', '부기능: 내향 감각 (Si)', '3차기능: 외향 직관 (Ne)', '열등기능: 내향 사고 (Ti)'],
      ratings: { Fe: 96, Si: 86, Ne: 58, Ti: 32 }
    },
    strengths: ['사람들을 한데 아우르는 압도적인 사교성과 온기', '타인의 필요와 감정을 민첩하게 챙기는 배려', '조직의 평화와 원만한 규칙을 성실히 이끎', '다정하고 인기가 많으며 충성심이 높음', '세심하게 챙겨주는 친절한 보살핌'],
    growth: ['타인의 인정과 평판에 너무 연연해하지 않기', '자신의 감정과 욕구도 솔직하게 드러내기', '모든 사람을 만족시킬 수 없음을 인정하기', '비판을 받을 때 개인적 혐오로 오해하지 않기', '때로는 혼자만의 조용한 시간 갖기'],
    romance: '연인에게 수시로 다정한 인사를 건네고 정성을 쏟는 헌신적인 사랑꾼입니다. 관계의 기념일과 약속을 소중하게 챙깁니다.',
    romanceTips: '상대방의 조언을 서운함으로 듣지 않고 객관적 조언으로 수용하려는 태도가 관계를 부드럽게 해줍니다.',
    careerJobs: ['호텔/고객지배인', '항공사 객실팀장', '사회복지 기획자', '이벤트 플래너', '교사', '영업 서비스 매니저'],
    careerStyle: '팀원 간 협동과 정서적 교류가 활발하며 따뜻한 보람을 나누는 일터가 제격입니다.',
    stressCauses: '인정받지 못함, 냉담함, 무관심, 갈등과 불화.',
    stressRemedy: '마음 맞는 친한 지인들을 모아 맛있는 것을 나누며 마음 나누기.',
    bestMatch: 'ISTP, ISFP',
    worstMatch: 'INTP, ENTP'
  },
  ENFJ: {
    title: '정의로운 카리스마 사회운동가',
    group: 'NF',
    keywords: ['#카리스마', '#선한영향력', '#공감능력', '#이끄는힘', '#성장응원'],
    desc: '사람들의 성장을 진심으로 응원하며 더 나은 세상을 향해 대중을 이끄는 열정적인 리더입니다. 뛰어난 공감력과 카리스마를 발휘합니다.',
    cognitive: {
      stack: ['주기능: 외향 감정 (Fe)', '부기능: 내향 직관 (Ni)', '3차기능: 외향 감각 (Se)', '열등기능: 내향 사고 (Ti)'],
      ratings: { Fe: 98, Ni: 88, Se: 60, Ti: 35 }
    },
    strengths: ['대중의 마음을 움직이는 선한 카리스마와 언변', '타인의 잠재력과 성장을 이끌어내는 동기부여 능력', '깊은 공감과 이타적인 이상주의', '사람 중심의 프로젝트를 성공적으로 통합함', '진정성 있는 인맥과 화합 형성'],
    growth: ['남을 돕느라 자기 자신을 혹사하지 않기', '타인의 문제나 슬픔을 지나치게 짊어지지 않기', '비판에 덜 민감해지고 감정적 거리두기 연습', '현실적인 제약 조건을 냉정하게 평가하기', '모든 사람이 나의 신념을 따르지 않을 수 있음을 인정'],
    romance: '상대방의 행복과 성장을 진심으로 돕고 깊은 교감을 이뤄내는 로맨틱한 연인입니다. 파트너에게 헌신하며 큰 비전을 공유합니다.',
    romanceTips: '과도한 챙김이 때로는 상대에게 부담이 될 수 있으므로 가끔은 편안하게 놓아주는 여유도 필요합니다.',
    careerJobs: ['정치인/사회운동가', '강연가/코치', '교육학자/교수', '인사 이사(CHO)', '비영리 단체 대표', '마케팅 이사'],
    careerStyle: '사람들에게 긍정적인 가치를 전하고 멘토링하며 함께 비전을 달성하는 조직 문화를 이끕니다.',
    stressCauses: '타인의 이기심과 신뢰 배신, 갈등 상황, 억울한 오해, 돕지 못하는 무력감.',
    stressRemedy: '명상, 자연 속에서의 휴식, 그리고 오롯이 나만을 위한 하루 선사.',
    bestMatch: 'INFP, ISFP',
    worstMatch: 'ISTP, INTP'
  },
  ENTJ: {
    title: '대담한 통솔자 지도자 리더',
    group: 'NT',
    keywords: ['#통솔자', '#비전', '#과감함', '#전략적', '#결단력'],
    desc: '명확한 장기 비전을 세우고 사람들과 자원을 결집시켜 목표를 반드시 쟁취하는 대담한 통솔자입니다. 타고난 리더십과 카리스마가 압도적입니다.',
    cognitive: {
      stack: ['주기능: 외향 사고 (Te)', '부기능: 내향 직관 (Ni)', '3차기능: 외향 감각 (Se)', '열등기능: 내향 감정 (Fi)'],
      ratings: { Te: 98, Ni: 90, Se: 65, Fi: 28 }
    },
    strengths: ['목표를 현실화하는 압도적인 비전과 실행력', '장기적인 전략 수립과 치밀한 자원 배분', '결단력 있고 자신감 넘치는 리더십', '비효율을 단칼에 잘라내는 문제 해결 능력', '도전을 두려워하지 않는 대담함'],
    growth: ['속도를 줄이고 동료들의 감정선과 사정 들여다보기', '자신의 주장이 틀릴 수 있음을 인정하는 겸손함', '지나치게 직설적이거나 독선적으로 비치지 않기', '휴식의 가치를 인정하고 번아웃 예방하기', '타인의 소소한 기여에도 진심 어린 칭찬 전하기'],
    romance: '파트너와 함께 지적으로 성장하고 미래를 개척하는 건설적인 연애를 지향합니다. 결단력 있게 연인을 이끌며 확고하게 지원합니다.',
    romanceTips: '연애는 서열이나 성과 경쟁이 아니므로 통제하려 들기보다 부드러운 마음을 나누는 데 집중하세요.',
    careerJobs: ['그룹 회장/CEO', '경영 컨설턴트', '벤처 캐피털리스트', '변호사/로펌 대표', '정책 기획관', '수석 관리자'],
    careerStyle: '자신이 리더십을 발휘하여 거대한 장기 비전을 집행할 수 있는 도전적 조직의 수장을 좋아합니다.',
    stressCauses: '비효율, 무능함, 우유부단함, 통제권의 상실과 고립.',
    stressRemedy: '복잡한 과제를 신속히 처리한 후 운동이나 경쟁 게임으로 스트레스 발산.',
    bestMatch: 'INTP, INFP',
    worstMatch: 'ISFP, ISTP'
  }
};

/* ------------------ APP STATE ------------------ */
let currentMode = 'standard';
let activeQuestions = [];
let currentIndex = 0;
let userAnswers = [];

/* ------------------ DOM ELEMENTS ------------------ */
const screens = {
  intro: document.getElementById('screen-intro'),
  quiz: document.getElementById('screen-quiz'),
  result: document.getElementById('screen-result')
};

function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove('active'));
  screens[name].classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ------------------ INTRO COMPASS ANIMATION & PHYSICS ------------------ */
function drawTicks() {
  const g = document.querySelector('#compass-intro .ticks');
  if (!g) return;
  g.innerHTML = '';
  const cx = 100, cy = 100, r1 = 82, r2 = 76;
  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI * 2;
    const x1 = cx + r1 * Math.sin(angle), y1 = cy - r1 * Math.cos(angle);
    const x2 = cx + r2 * Math.sin(angle), y2 = cy - r2 * Math.cos(angle);
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', x1); line.setAttribute('y1', y1);
    line.setAttribute('x2', x2); line.setAttribute('y2', y2);
    line.setAttribute('class', 'tick');
    g.appendChild(line);
  }
}
drawTicks();

const requestAnimFrame = typeof window !== 'undefined' && window.requestAnimationFrame
  ? window.requestAnimationFrame.bind(window)
  : (cb => setTimeout(cb, 16));

function initCompassPhysics() {
  const needle = document.getElementById('needle-intro');
  const miniNeedle = document.querySelector('.mini-needle-group');
  if (!needle) return;

  let currentAngle = 0;
  let targetAngle = 180;
  let velocity = 0;
  let direction = 1;

  // Physical spring & recoil constants
  const stiffness = 0.045;
  const damping = 0.85;

  function updatePhysics() {
    const force = (targetAngle - currentAngle) * stiffness;
    velocity = (velocity + force) * damping;
    currentAngle += velocity;

    needle.style.transform = `rotate(${currentAngle}deg)`;

    if (miniNeedle) {
      miniNeedle.style.transform = `rotate(${currentAngle * 0.5}deg)`;
      miniNeedle.style.transformOrigin = '20px 20px';
    }

    requestAnimFrame(updatePhysics);
  }

  requestAnimFrame(updatePhysics);

  // Autonomous Recoil Loop: Alternate between Clockwise and Counter-Clockwise with Spring Recoil
  function stepRecoilLoop() {
    direction = -direction;
    const amount = direction * (180 + Math.random() * 260);
    targetAngle += amount;
    velocity += direction * (15 + Math.random() * 20);

    const nextInterval = 2200 + Math.random() * 1300;
    setTimeout(stepRecoilLoop, nextInterval);
  }

  setTimeout(stepRecoilLoop, 400);

  window.triggerCompassSpin = function(extraSpins = 1) {
    const dir = Math.random() > 0.5 ? 1 : -1;
    targetAngle += dir * (360 * extraSpins + Math.random() * 90);
    velocity += dir * 30;
  };
}

initCompassPhysics();

/* ------------------ MODE SELECTION ------------------ */
document.querySelectorAll('.mode-card').forEach(card => {
  card.addEventListener('click', () => {
    document.querySelectorAll('.mode-card').forEach(c => c.classList.remove('active'));
    card.classList.add('active');
    const radio = card.querySelector('input');
    if (radio) {
      radio.checked = true;
      currentMode = radio.value || card.dataset.mode;
    }
    playSound('click');

    if (window.triggerCompassSpin) {
      window.triggerCompassSpin(1);
    }
  });
});

/* ------------------ QUESTION SLICING BY MODE ------------------ */
let isAnswering = false;

function prepareQuestions() {
  if (currentMode === 'quick') {
    const sliced = [];
    ['EI', 'SN', 'TF', 'JP', 'AT'].forEach(axis => {
      const items = MASTER_QUESTIONS.filter(q => q.axis === axis);
      sliced.push(...items.slice(0, 4));
    });
    activeQuestions = shuffleQuestions(sliced);
  } else if (currentMode === 'standard') {
    const sliced = [];
    ['EI', 'SN', 'TF', 'JP', 'AT'].forEach(axis => {
      const items = MASTER_QUESTIONS.filter(q => q.axis === axis);
      sliced.push(...items.slice(0, 8));
    });
    activeQuestions = shuffleQuestions(sliced);
  } else {
    activeQuestions = shuffleQuestions(MASTER_QUESTIONS);
  }
  userAnswers = new Array(activeQuestions.length).fill(null);
  currentIndex = 0;
  isAnswering = false;
}

function shuffleQuestions(questions) {
  const shuffled = [...questions];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/* ------------------ QUIZ RENDER ------------------ */
function renderQuestion() {
  const q = activeQuestions[currentIndex];
  const total = activeQuestions.length;

  const currentStr = String(currentIndex + 1).padStart(2, '0');
  const totalStr = String(total).padStart(2, '0');
  const progressPct = Math.round(((currentIndex + 1) / total) * 100);

  const elCurrent = document.getElementById('progress-current');
  if (elCurrent) elCurrent.textContent = currentStr;

  const elTotal = document.getElementById('progress-total');
  if (elTotal) elTotal.textContent = totalStr;

  const elPercent = document.getElementById('progress-percent');
  if (elPercent) elPercent.textContent = `${progressPct}%`;

  const elFill = document.getElementById('progress-fill');
  if (elFill) elFill.style.width = `${progressPct}%`;

  const remainingCount = total - currentIndex;
  const remMin = Math.ceil(remainingCount * 0.15);
  const elTime = document.getElementById('time-estimate');
  if (elTime) elTime.textContent = `약 ${remMin}분 남음`;

  const elAxis = document.getElementById('axis-tag');
  if (elAxis) elAxis.textContent = '성향 질문';

  const elQIndex = document.getElementById('question-index');
  if (elQIndex) elQIndex.textContent = `Q${currentIndex + 1}`;

  const elQText = document.getElementById('question-text');
  if (elQText) elQText.textContent = q.text;

  document.querySelectorAll('.likert-btn').forEach(btn => {
    const val = Number(btn.dataset.value);
    btn.classList.toggle('selected', val === userAnswers[currentIndex]);
  });

  const btnBack = document.getElementById('btn-back');
  if (btnBack) btnBack.disabled = currentIndex === 0;
}

function selectAnswer(val) {
  if (isAnswering) return;
  isAnswering = true;

  userAnswers[currentIndex] = val;
  playSound('click');
  saveTestDraft();
  renderQuestion();

  setTimeout(() => {
    if (currentIndex < activeQuestions.length - 1) {
      currentIndex++;
      saveTestDraft();
      renderQuestion();
      isAnswering = false;
    } else {
      isAnswering = false;
      finishQuiz();
    }
  }, 180);
}

document.querySelectorAll('.likert-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    selectAnswer(Number(btn.dataset.value));
  });
});

document.getElementById('btn-back').addEventListener('click', () => {
  if (currentIndex > 0) {
    currentIndex--;
    playSound('prev');
    renderQuestion();
  }
});

document.getElementById('btn-start').addEventListener('click', () => {
  if (window.triggerCompassSpin) {
    window.triggerCompassSpin(2);
  }
  prepareQuestions();
  playSound('click');
  showScreen('quiz');
  renderQuestion();
});

document.getElementById('btn-restart-mid').addEventListener('click', confirmRestart);
document.getElementById('btn-restart').addEventListener('click', resetAll);
document.getElementById('nav-brand-btn').addEventListener('click', confirmRestart);

function resetAll() {
  playSound('click');
  try {
    window.history.replaceState({}, '', window.location.pathname);
  } catch (e) {}
  showScreen('intro');
  checkAndPromptRestoration();
}

// If the user has already answered at least one question mid-quiz,
// confirm before discarding their progress.
function confirmRestart() {
  const hasProgress = screens.quiz.classList.contains('active') &&
    userAnswers.some(a => a !== null);
  if (hasProgress && !window.confirm('진행 중인 검사 내용이 사라집니다. 처음부터 다시 시작할까요?')) {
    return;
  }
  resetAll();
}

/* ------------------ HOTKEYS ------------------ */
function getOpenModal() {
  return document.querySelector('.modal-overlay.active');
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const openModal = getOpenModal();
    if (openModal) {
      openModal.classList.remove('active');
      return;
    }
    if (screens.quiz.classList.contains('active')) {
      confirmRestart();
    }
    return;
  }

  if (!screens.quiz.classList.contains('active') || getOpenModal()) return;

  if (['1', '2', '3', '4', '5'].includes(e.key)) {
    const valMap = { '1': -2, '2': -1, '3': 0, '4': 1, '5': 2 };
    selectAnswer(valMap[e.key]);
  } else if (e.key === 'ArrowLeft' || e.key === 'Backspace') {
    if (currentIndex > 0) {
      currentIndex--;
      playSound('prev');
      renderQuestion();
    }
  }
});

/* ------------------ SCORING ENGINE (OEJTS-Style Directional Summation) ------------------ */
// Scoring approach inspired by Open Extended Jungian Type Scales (OEJTS):
// - Each item contributes dir * response_value to its axis
// - No artificial weights — preference strength = raw sum / max possible sum × 100
// Reference: openpsychometrics.org/tests/OEJTS/development/ (n=25,568)

// Response Consistency Index (%): detects contradictions within each axis.
// Items with the same direction on an axis should be answered similarly.
// If a user strongly agrees (+2) on one and strongly disagrees (-2) on another
// same-direction item, that's a contradiction that lowers the index.
function calculateResponseConsistency(questions, answers) {
  if (!questions || !answers || answers.length === 0) return 96;
  let contradictions = 0;
  let pairsChecked = 0;

  Object.keys(AXES).forEach(axisKey => {
    const posItems = [];
    const negItems = [];
    questions.forEach((q, i) => {
      if (q.axis !== axisKey || answers[i] === null || answers[i] === 0) return;
      if (q.dir === 1) posItems.push(answers[i]);
      else negItems.push(answers[i]);
    });

    [posItems, negItems].forEach(group => {
      for (let i = 0; i < group.length; i++) {
        for (let j = i + 1; j < group.length; j++) {
          pairsChecked++;
          if ((group[i] > 0 && group[j] < 0) || (group[i] < 0 && group[j] > 0)) {
            contradictions += (Math.abs(group[i]) + Math.abs(group[j])) / 4;
          }
        }
      }
    });
  });

  if (pairsChecked === 0) return 96;
  const contradictionRate = contradictions / pairsChecked;
  return Math.max(60, Math.min(99, Math.round(99 - contradictionRate * 40)));
}

/* ------------------ FINISH QUIZ (Directional Point Distribution & Tie-Breaker) ------------------ */
function finishQuiz() {
  playSound('finish');

  const rawScores = { EI: 0, SN: 0, TF: 0, JP: 0, AT: 0 };
  const maxScores = { EI: 0, SN: 0, TF: 0, JP: 0, AT: 0 };
  const itemCounts = { EI: 0, SN: 0, TF: 0, JP: 0, AT: 0 };
  const posScores = { EI: 0, SN: 0, TF: 0, JP: 0, AT: 0 };
  const totalScores = { EI: 0, SN: 0, TF: 0, JP: 0, AT: 0 };

  activeQuestions.forEach((q, i) => {
    const val = userAnswers[i] ?? 0;
    rawScores[q.axis] += q.dir * val;
    maxScores[q.axis] += 2;
    itemCounts[q.axis] += 1;

    // Likert point allocation (0..4 scale per item)
    const posPts = q.dir === 1 ? (val + 2) : (2 - val);
    posScores[q.axis] += posPts;
    totalScores[q.axis] += 4;
  });

  const leans = {};
  const mathData = {};

  const cogScores = calculateCognitiveStackFromAnswers(activeQuestions, userAnswers);

  const resolveTie = (axisKey, posType, negType) => {
    if (axisKey === 'EI') return cogScores.Ne + cogScores.Se >= cogScores.Ni + cogScores.Si ? posType : negType;
    if (axisKey === 'SN') return cogScores.Se + cogScores.Si >= cogScores.Ne + cogScores.Ni ? posType : negType;
    if (axisKey === 'TF') return cogScores.Te + cogScores.Ti >= cogScores.Fe + cogScores.Fi ? posType : negType;
    if (axisKey === 'JP') return cogScores.Te + cogScores.Fe >= cogScores.Ne + cogScores.Se ? posType : negType;
    if (axisKey === 'AT') return cogScores.stability >= 50 ? posType : negType;
    return posType;
  };

  Object.keys(AXES).forEach(axisKey => {
    const totalPts = totalScores[axisKey] || 1;
    let posPct = Math.round((posScores[axisKey] / totalPts) * 100);

    // Exact 50% boundary tie-breaker: nudge by 1% so no axis remains stuck at 50%
    if (posPct === 50) {
      const posType = AXES[axisKey].pos;
      const negType = AXES[axisKey].neg;
      const winner = resolveTie(axisKey, posType, negType);
      posPct = winner === posType ? 51 : 49;
    }

    let lean = (posPct - 50) * 2;
    lean = Math.max(-99.9, Math.min(99.9, lean));
    leans[axisKey] = lean;

    mathData[axisKey] = {
      raw: rawScores[axisKey],
      max: maxScores[axisKey],
      pct: Math.abs(lean).toFixed(1),
      count: itemCounts[axisKey]
    };
  });

  const reliabilityPercent = calculateResponseConsistency(activeQuestions, userAnswers);

  const eOrI = leans.EI >= 0 ? 'E' : 'I';
  const sOrN = leans.SN >= 0 ? 'S' : 'N';
  const tOrF = leans.TF >= 0 ? 'T' : 'F';
  const jOrP = leans.JP >= 0 ? 'J' : 'P';
  const aOrT = leans.AT >= 0 ? '-A' : '-T';

  const mbtiCore = `${eOrI}${sOrN}${tOrF}${jOrP}`;
  const fullType = `${mbtiCore}${aOrT}`;

  clearTestDraft();
  renderResult(mbtiCore, fullType, leans, rawScores, itemCounts, true, mathData, reliabilityPercent);
  updateURLWithType(fullType);
  showScreen('result');
}

function calculateCognitiveStackFromAnswers(questions, answers) {
  const stack = { Ne: 50, Ni: 50, Se: 50, Si: 50, Te: 50, Ti: 50, Fe: 50, Fi: 50, stability: 50 };
  if (!questions || !answers) return stack;

  questions.forEach((q, i) => {
    const val = answers[i] ?? 0;
    if (val === 0) return; // neutral answer contributes nothing
    const mag = Math.abs(val); // always use magnitude for score increments

    if (q.axis === 'EI') {
      if (q.dir * val > 0) { stack.Ne += mag * 3; stack.Se += mag * 3; stack.Te += mag * 2; stack.Fe += mag * 2; }
      else { stack.Ni += mag * 3; stack.Si += mag * 3; stack.Ti += mag * 2; stack.Fi += mag * 2; }
    } else if (q.axis === 'SN') {
      if (q.dir * val > 0) { stack.Se += mag * 4; stack.Si += mag * 4; }
      else { stack.Ne += mag * 4; stack.Ni += mag * 4; }
    } else if (q.axis === 'TF') {
      if (q.dir * val > 0) { stack.Te += mag * 4; stack.Ti += mag * 4; }
      else { stack.Fe += mag * 4; stack.Fi += mag * 4; }
    } else if (q.axis === 'AT') {
      stack.stability += q.dir * val * 5;
    }
  });

  return stack;
}

/* ------------------ RENDER RESULT & DIAGNOSTICS ------------------ */
function renderResult(coreType, fullType, leans, scores = {}, counts = {}, isLiveUserTest = false, mathData = null, reliabilityPercent = 96) {
  const data = MBTI_DICTIONARY[coreType] || MBTI_DICTIONARY['ENFP'];
  const isA = fullType.endsWith('-A');
  lastRenderedLeans = { ...lastRenderedLeans, ...leans };

  document.getElementById('result-type').textContent = fullType;
  document.getElementById('result-title').textContent = data.title;
  document.getElementById('result-desc').textContent = data.desc;

  // Populate hidden input for Netlify survey form
  const hiddenResultInput = document.getElementById('survey-hidden-test-result');
  if (hiddenResultInput) {
    hiddenResultInput.value = fullType;
  }
  const surveyForm = document.getElementById('mbti-survey-form');
  const surveySuccessBox = document.getElementById('survey-success-box');
  if (surveyForm && surveySuccessBox) {
    surveyForm.style.display = 'block';
    surveyForm.reset();
    surveySuccessBox.style.display = 'none';
  }

  // Identity Badge
  const idBox = document.getElementById('result-identity-box');
  idBox.innerHTML = `
    <span class="id-badge">${isA ? '자기주도형 (-A)' : '신중형 (-T)'}</span>
    <span class="id-subtext">${isA ? 'Assertive Identity' : 'Turbulent Identity'}</span>
  `;

  // Reliability Badge
  const relWrap = document.getElementById('result-reliability-wrap');
  if (relWrap) {
    const relScore = reliabilityPercent || 96;
    relWrap.innerHTML = `
      <div class="reliability-badge">
        <span>🛡️ 내 응답 일관성 신뢰도 Index: <strong>${relScore}% (${relScore >= 90 ? '매우 우수' : relScore >= 80 ? '우수' : '양호'})</strong></span>
      </div>
    `;
  }

  // Explicit Identity Explanation Card
  const idCard = document.getElementById('identity-explain-card');
  if (isA) {
    idCard.innerHTML = `
      <div class="id-card-title">💡 -A (자기주도형 / Assertive) 지표 분석</div>
      <div class="id-card-desc">
        성격 뒤에 붙는 <strong>-A (Assertive)</strong>는 <strong>자기주도형 / 정서적 안정감</strong>을 의미합니다.<br>
        스트레스나 타인의 비판에 쉽게 흔들리지 않으며, 스스로의 결정에 강한 확신과 대범함을 보입니다. 지나친 걱정보다는 현재의 해결책에 집중하는 강인한 멘탈을 지니고 있습니다.
      </div>
    `;
  } else {
    idCard.innerHTML = `
      <div class="id-card-title">💡 -T (신중형 / Turbulent) 지표 분석</div>
      <div class="id-card-desc">
        성격 뒤에 붙는 <strong>-T (Turbulent)</strong>는 <strong>신중형 / 완벽주의 성찰형</strong>을 의미합니다.<br>
        자신에게 엄격하고 완벽을 추구하며 타인의 의견을 세심하게 살핍니다. 성공에 대한 열망과 섬세함을 바탕으로 끊임없이 자기발전을 꾀하는 디테일한 성향입니다.
      </div>
    `;
  }

  // Keywords
  document.getElementById('result-keywords').innerHTML = data.keywords.map(k => `<span class="kw-pill">${k}</span>`).join('');

  // Gauges (16Personalities Dual Bar Style)
  const gaugesEl = document.getElementById('gauges');
  gaugesEl.innerHTML = '';

  Object.keys(AXES).forEach(axisKey => {
    const axis = AXES[axisKey];
    const meta = RESULT_AXIS_META[axisKey] || { title: axisKey, posName: axis.posLabel, negName: axis.negLabel, cls: '' };
    const lean = leans[axisKey] ?? 0;
    const posPercent = Math.round(50 + lean / 2);
    const negPercent = 100 - posPercent;
    const isPos = lean >= 0;

    const winnerName = isPos ? meta.posName.split(' ')[0] : meta.negName.split(' ')[0];
    const winnerScore = isPos ? posPercent : negPercent;

    const g = document.createElement('div');
    g.className = `gauge-16p-card ${meta.cls}`;
    g.innerHTML = `
      <div class="gauge-16p-head">
        <span class="gauge-16p-title">${meta.title}</span>
        <span class="gauge-16p-winner">${winnerName} ${winnerScore}%</span>
      </div>
      <div class="gauge-16p-labels">
        <div class="pole-side left ${isPos ? 'active' : ''}">
          <span class="pole-name">${meta.posName}</span>
          <span class="pole-num">${posPercent}%</span>
        </div>
        <div class="pole-side right ${!isPos ? 'active' : ''}">
          <span class="pole-name">${meta.negName}</span>
          <span class="pole-num">${negPercent}%</span>
        </div>
      </div>
      <div class="gauge-16p-bar-wrap">
        <div class="bar-side left ${isPos ? 'dominant' : ''}" style="width:${posPercent}%;"></div>
        <div class="gauge-mid-line" title="50% 기준 분기점"><span class="mid-tag">50%</span></div>
        <div class="bar-side right ${!isPos ? 'dominant' : ''}" style="width:${negPercent}%;"></div>
      </div>
    `;
    gaugesEl.appendChild(g);
  });

  // Render Evidence Cards
  renderResultEvidence(coreType, leans, isLiveUserTest);

  // Strengths & Growth
  document.getElementById('result-strengths').innerHTML = data.strengths.map(s => `<li>${s}</li>`).join('');
  document.getElementById('result-growth').innerHTML = data.growth.map(g => `<li>${g}</li>`).join('');

  // Romance
  document.getElementById('result-romance').innerHTML = `<p>${data.romance}</p>`;
  document.getElementById('result-romance-tips').innerHTML = `<p>${data.romanceTips}</p>`;

  // Career
  document.getElementById('result-career-jobs').innerHTML = data.careerJobs.map(j => `<span class="job-chip">${j}</span>`).join('');
  document.getElementById('result-career-style').innerHTML = `<p>${data.careerStyle}</p>`;

  // Stress
  document.getElementById('result-stress-causes').innerHTML = `<p>${data.stressCauses}</p>`;
  document.getElementById('result-stress-remedy').innerHTML = `<p>${data.stressRemedy}</p>`;

  // Compatibility
  document.getElementById('result-compat-best-type').textContent = data.bestMatch;
  document.getElementById('result-compat-best-desc').textContent = `${data.bestMatch} 유형과의 만남은 서로의 부족한 점을 시너지로 바꿔주는 최고의 보완적 결합입니다.`;
  document.getElementById('result-compat-worst-type').textContent = data.worstMatch;
  document.getElementById('result-compat-worst-desc').textContent = `${data.worstMatch} 유형과는 가치관의 우선순위가 달라 갈등이 생길 수 있으므로 경청과 배려가 필요합니다.`;

  // Render Math Breakdown
  renderLiveMathBreakdown(scores, counts, leans, coreType, isLiveUserTest, mathData);

  renderCognitiveStack(data.cognitive);
  drawRadarChart(data.cognitive.ratings);
  renderTopCognitiveSummary(data.cognitive.ratings);
}

/* ------------------ RESULT EVIDENCE ENGINE (WHY YOU GOT THIS RESULT) ------------------ */
function renderResultEvidence(coreType, leans, isLiveUserTest) {
  const container = document.getElementById('result-evidence-list');
  if (!container) return;
  container.innerHTML = '';

  const evidenceItems = [];

  if (isLiveUserTest && activeQuestions.length > 0 && userAnswers.length > 0) {
    const strongAnswers = [];
    activeQuestions.forEach((q, i) => {
      const val = userAnswers[i];
      if (val !== null && Math.abs(val) >= 1) {
        const score = q.weight * q.dir * val;
        strongAnswers.push({ q, val, score });
      }
    });

    strongAnswers.sort((a, b) => Math.abs(b.score) - Math.abs(a.score));
    const top4 = strongAnswers.slice(0, 4);

    top4.forEach(item => {
      const axisName = RESULT_AXIS_META[item.q.axis]?.title.split(' ')[0] || item.q.axis;
      const responseTxt = item.val === 2 ? '매우 그렇다' : item.val === 1 ? '그렇다' : item.val === -1 ? '아니다' : '매우 아니다';
      const icon = item.q.axis === 'EI' ? '⚡' : item.q.axis === 'SN' ? '🎯' : item.q.axis === 'TF' ? '⚖️' : item.q.axis === 'JP' ? '📋' : '🛡️';
      
      evidenceItems.push({
        icon: icon,
        tag: axisName,
        text: `질문 <strong>"${item.q.text}"</strong>에서 <code>[${responseTxt}]</code>라고 응답하신 내역이 <strong>${axisName}</strong> 지표 판정에 핵심 근거로 반영되었습니다.`
      });
    });
  }

  if (evidenceItems.length === 0) {
    const isE = coreType.includes('E');
    const isS = coreType.includes('S');
    const isT = coreType.includes('T');
    const isJ = coreType.includes('J');

    evidenceItems.push({
      icon: '⚡',
      tag: '에너지 (E/I)',
      text: `외부 자극 교류 및 <strong>${isE ? '외부 활동을 통한 에너지 충전(E)' : '혼자만의 정돈을 통한 에너지 충전(I)'}</strong> 성향이 지표 판정에 주요하게 작동했습니다.`
    });
    evidenceItems.push({
      icon: '🎯',
      tag: '마인드 (S/N)',
      text: `정보 수집 방식에서 <strong>${isS ? '검증된 실제 경험과 현실 데이터(S)' : '숨겨진 가능성과 창의적 비유(N)'}</strong> 선호도가 핵심 근거로 반영되었습니다.`
    });
    evidenceItems.push({
      icon: '⚖️',
      tag: '본성 (T/F)',
      text: `의사결정 시 <strong>${isT ? '객관적 인과관계와 논리적 원칙(T)' : '사람 사이의 화합과 정서적 공감(F)'}</strong>을 우선시하는 기준이 적용되었습니다.`
    });
    evidenceItems.push({
      icon: '📋',
      tag: '전술 (J/P)',
      text: `생활 양식에서 <strong>${isJ ? '체계적인 계획과 사전 준비(J)' : '유연하고 즉흥적인 대처 능력(P)'}</strong>을 선호하는 방식이 도출되었습니다.`
    });
  }

  evidenceItems.forEach(item => {
    const div = document.createElement('div');
    div.className = 'evidence-item';
    div.innerHTML = `
      <span class="evidence-icon">${item.icon}</span>
      <div>
        <span class="evidence-tag">${item.tag}</span>
        <span>${item.text}</span>
      </div>
    `;
    container.appendChild(div);
  });

  // Reset evidence collapse state on new result render
  const btnToggle = document.getElementById('btn-toggle-evidence');
  const collapseBody = document.getElementById('evidence-collapse-body');
  if (btnToggle && collapseBody) {
    collapseBody.style.display = 'none';
    btnToggle.classList.remove('expanded');
    btnToggle.setAttribute('aria-expanded', 'false');
    const lbl = btnToggle.querySelector('.toggle-lbl');
    if (lbl) lbl.textContent = '상세 보기';
  }
}

/* ------------------ LIVE MATH BREAKDOWN RENDER ------------------ */
function renderLiveMathBreakdown(scores, counts, leans, coreType, isLiveUserTest, mathData) {
  const container = document.getElementById('live-math-breakdown');
  if (!container) return;
  container.innerHTML = '';

  const notice = document.createElement('div');
  notice.style.marginBottom = '12px';
  notice.style.color = isLiveUserTest ? '#FFD466' : '#4ADE80';
  notice.style.fontWeight = 'bold';
  notice.innerHTML = isLiveUserTest ? `내 응답 기준 방향 합산 채점 내역` : `📌 ${coreType} 대표 성향 채점 예시`;
  container.appendChild(notice);

  Object.keys(AXES).forEach(axisKey => {
    const axis = AXES[axisKey];
    const lean = leans[axisKey] ?? 0;
    const posPct = Math.round(50 + lean / 2);
    const negPct = 100 - posPct;
    const mData = mathData?.[axisKey];

    const row = document.createElement('div');
    row.className = 'live-math-row';
    row.innerHTML = `
      <span>[${axisKey}] ${axis.posLabel} vs ${axis.negLabel}</span>
      <span>${mData ? `합산: ${mData.raw > 0 ? '+' : ''}${mData.raw}/${mData.max} (선호 강도 ${mData.pct}%) | ` : ''}${axis.pos}: ${posPct}% vs ${axis.neg}: ${negPct}%</span>
    `;
    container.appendChild(row);
  });
}

/* ------------------ COGNITIVE CODE BADGE HELPER ------------------ */
function renderCogCodeBadge(code) {
  if (!code || code.length < 2) return code || '';
  const main = code.charAt(0);
  const sub = code.substring(1);
  return `<span class="cog-badge"><span class="cog-main">${main}</span><span class="cog-sub">${sub}</span></span>`;
}

function renderCognitiveStack(cogData) {
  const container = document.getElementById('cognitive-stack');
  if (!container) return;
  container.innerHTML = '';
  cogData.stack.forEach(item => {
    const [rank, nameStr] = item.split(': ');
    const match = nameStr ? nameStr.match(/^(.*?)\s*\(([A-Z][a-z])\)$/) : null;
    const cleanName = match ? match[1] : nameStr;
    const codeStr = match ? match[2] : '';

    const card = document.createElement('div');
    card.className = 'cog-card';
    card.innerHTML = `
      <div class="cog-rank">${rank}</div>
      ${codeStr ? `<div class="cog-badge-wrap">${renderCogCodeBadge(codeStr)}</div>` : ''}
      <div class="cog-name">${cleanName}</div>
    `;
    container.appendChild(card);
  });
}

const COGNITIVE_DESCRIPTIONS = {
  Ne: '새로운 가능성과 무궁무진한 아이디어를 빠르게 연결하고 탐색하는 발상력',
  Ni: '본질을 꿰뚫어 보고 사물의 깊은 통찰과 미래 청사진을 도출하는 혜안',
  Se: '현재 오감 자극과 현실 데이터에 민첩하고 즉각적으로 대처하는 현장 감각',
  Si: '과거 경험과 구체적 리얼 데이터를 기억하고 안정적으로 체계화하는 정밀함',
  Te: '목표 달성을 위해 객관적 논리와 효율적 시스템을 구축하는 실행력',
  Ti: '사물의 근본 원리와 논리적 메커니즘을 엄밀하게 분석하고 가다듬는 사색력',
  Fe: '타인의 감정과 분위기를 빠르게 파악하고 정서적 조화를 이끄는 공감력',
  Fi: '자신만의 고유한 내면 가치관과 정서적 진정성을 깊이 탐구하는 신념'
};

function renderTopCognitiveSummary(ratings) {
  const container = document.getElementById('top-cognitive-summary');
  if (!container) return;
  container.innerHTML = '';

  if (!ratings) return;

  const sortedKeys = Object.keys(ratings).sort((a, b) => (ratings[b] || 0) - (ratings[a] || 0));
  const top3 = sortedKeys.slice(0, 3);
  const rankLabels = ['1위 · 핵심 주기능', '2위 · 지원 부기능', '3위 · 보조 3차기능'];

  top3.forEach((code, idx) => {
    const score = Math.round(ratings[code] || 50);
    const fullName = COGNITIVE_LABEL_MAP[code] || code;
    const desc = COGNITIVE_DESCRIPTIONS[code] || '해당 인지기능의 주요 발달 특성입니다.';

    const card = document.createElement('div');
    card.className = 'top-cog-card';
    card.innerHTML = `
      <div class="top-cog-body">
        <div class="top-cog-head">
          <span class="top-cog-name">
            <span class="top-cog-rank">${rankLabels[idx]}</span>
            <span>${fullName}</span>
          </span>
          <span class="top-cog-score">${score}%</span>
        </div>
        <div class="top-cog-desc">${desc}</div>
      </div>
    `;
    container.appendChild(card);
  });
}

function setupHDCanvas(canvas, logicalWidth, logicalHeight) {
  const dpr = Math.max(window.devicePixelRatio || 1, 2);
  canvas.width = logicalWidth * dpr;
  canvas.height = logicalHeight * dpr;
  canvas.style.width = `${logicalWidth}px`;
  canvas.style.height = `${logicalHeight}px`;

  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w: logicalWidth, h: logicalHeight };
}

function getDirectionalTextPos(angle, cx, cy, rOffset) {
  const lx = cx + rOffset * Math.cos(angle);
  const ly = cy + rOffset * Math.sin(angle);

  let align = 'center';
  let baseline = 'middle';

  const cos = Math.cos(angle);
  const sin = Math.sin(angle);

  if (cos > 0.15) {
    align = 'left';
  } else if (cos < -0.15) {
    align = 'right';
  } else {
    align = 'center';
  }

  if (sin > 0.15) {
    baseline = 'top';
  } else if (sin < -0.15) {
    baseline = 'bottom';
  } else {
    baseline = 'middle';
  }

  return { lx, ly, align, baseline };
}

function drawRadarChart(ratings) {
  const canvas = document.getElementById('radar-canvas');
  if (!canvas) return;

  const { ctx, w, h } = setupHDCanvas(canvas, 400, 310);
  const cx = w / 2, cy = h / 2, r = 100;

  ctx.clearRect(0, 0, w, h);

  const keys = Object.keys(ratings);
  const total = keys.length;

  // Background concentric grid rings with level % labels (25%, 50%, 75%, 100%)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 1;
  for (let level = 1; level <= 4; level++) {
    const curR = (r / 4) * level;
    ctx.beginPath();
    for (let i = 0; i < total; i++) {
      const angle = (i / total) * Math.PI * 2 - Math.PI / 2;
      const x = cx + curR * Math.cos(angle);
      const y = cy + curR * Math.sin(angle);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();

    // Concentric level percent indicator on top vertical axis
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.font = '600 9px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`${level * 25}%`, cx, cy - curR + 2);
  }

  // Radial axis lines and outward directional labels
  for (let i = 0; i < total; i++) {
    const angle = (i / total) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + r * Math.cos(angle), cy + r * Math.sin(angle));
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.stroke();

    const score = Math.round(ratings[keys[i]] || 50);
    const fnName = COGNITIVE_LABEL_MAP[keys[i]] || keys[i];
    const fullLabel = `${fnName} ${score}%`;

    const { lx, ly, align, baseline } = getDirectionalTextPos(angle, cx, cy, r + 14);

    ctx.fillStyle = '#818CF8';
    ctx.font = 'bold 11px "IBM Plex Sans KR", sans-serif';
    ctx.textAlign = align;
    ctx.textBaseline = baseline;
    ctx.fillText(fullLabel, lx, ly);
  }

  // Filled polygon for ratings
  ctx.beginPath();
  for (let i = 0; i < total; i++) {
    const score = Math.round(ratings[keys[i]] || 50);
    const curR = (r * (score / 100));
    const angle = (i / total) * Math.PI * 2 - Math.PI / 2;
    const x = cx + curR * Math.cos(angle);
    const y = cy + curR * Math.sin(angle);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();

  ctx.fillStyle = 'rgba(129, 140, 248, 0.25)';
  ctx.fill();
  ctx.strokeStyle = '#818CF8';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Draw crisp glowing green vertex dots
  for (let i = 0; i < total; i++) {
    const score = Math.round(ratings[keys[i]] || 50);
    const curR = (r * (score / 100));
    const angle = (i / total) * Math.PI * 2 - Math.PI / 2;
    const x = cx + curR * Math.cos(angle);
    const y = cy + curR * Math.sin(angle);

    // Glowing halo
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(52, 211, 153, 0.35)';
    ctx.fill();

    // Solid core dot
    ctx.beginPath();
    ctx.arc(x, y, 3.8, 0, Math.PI * 2);
    ctx.fillStyle = '#34D399';
    ctx.fill();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
}

/* ------------------ TAB SWITCHING ------------------ */
document.querySelectorAll('.d-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.d-tab').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));

    btn.classList.add('active');
    const target = document.getElementById(btn.dataset.tab);
    if (target) target.classList.add('active');
    playSound('click');
  });
});

/* ------------------ EXPORT CARD PNG ------------------ */
const btnDownloadCard = document.getElementById('btn-download-card');
if (btnDownloadCard) {
  btnDownloadCard.addEventListener('click', exportResultCard);
}

async function exportResultCard() {
  playSound('click');
  const fullType = (document.getElementById('result-type')?.textContent || 'MBTI').trim();
  const targetEl = buildExportCaptureNode();

  showToast('결과 이미지를 생성 중입니다...');

  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
  } catch (e) {}

  if (window.html2canvas && targetEl) {
    html2canvas(targetEl, {
      backgroundColor: document.documentElement.getAttribute('data-theme') === 'light' ? '#FFFFFF' : '#0E1D18',
      scale: 2,
      useCORS: true,
      logging: false
    }).then(canvas => {
      const link = document.createElement('a');
      link.download = `성격나침반_진단리포트_${fullType}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      showToast('결과 이미지(PNG)가 저장되었습니다!');
      targetEl.remove();
    }).catch(err => {
      console.error(err);
      targetEl.remove();
      fallbackExportCanvas(fullType);
    });
  } else {
    if (targetEl) targetEl.remove();
    fallbackExportCanvas(fullType);
  }
}

function buildExportCaptureNode() {
  const hero = document.querySelector('.result-hero-card');
  const gauges = document.querySelector('.result-gauges-card');
  if (!hero || !gauges) return hero;

  const wrapper = document.createElement('div');
  wrapper.className = 'export-capture-card';
  wrapper.appendChild(hero.cloneNode(true));
  wrapper.appendChild(gauges.cloneNode(true));
  document.body.appendChild(wrapper);
  return wrapper;
}

function fallbackExportCanvas(fullType) {
  const canvas = document.getElementById('card-export-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;

  const titleText = (document.getElementById('result-title')?.textContent || '').trim();
  const isLight = document.documentElement.getAttribute('data-theme') === 'light';

  ctx.fillStyle = isLight ? '#FFFFFF' : '#091813';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = isLight ? '#059669' : '#FFD466';
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, w - 40, h - 40);

  ctx.fillStyle = isLight ? '#059669' : '#4ADE80';
  ctx.font = 'bold 16px IBM Plex Mono, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PERSONALITY COMPASS · DIAGNOSTIC REPORT', w / 2, 70);

  ctx.fillStyle = isLight ? '#091813' : '#FFD466';
  ctx.font = 'bold 72px Outfit, sans-serif';
  ctx.fillText(fullType, w / 2, 170);

  ctx.fillStyle = isLight ? '#162E25' : '#FFFFFF';
  ctx.font = 'bold 28px IBM Plex Sans KR, sans-serif';
  ctx.fillText(titleText, w / 2, 230);

  ctx.fillStyle = isLight ? '#091813' : '#FFFFFF';
  ctx.font = 'bold 24px IBM Plex Sans KR, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('5대 성격 축 선호 비율', 90, 315);

  Object.keys(AXES).forEach((axisKey, idx) => {
    const meta = RESULT_AXIS_META[axisKey];
    const lean = lastRenderedLeans[axisKey] ?? 0;
    const posPct = Math.round(50 + lean / 2);
    const negPct = 100 - posPct;
    const isPos = lean >= 0;
    const winnerName = isPos ? meta.posName : meta.negName;
    const winnerPct = isPos ? posPct : negPct;
    const y = 370 + idx * 112;
    const barX = 90;
    const barY = y + 46;
    const barW = w - 180;
    const barH = 18;

    ctx.fillStyle = isLight ? '#162E25' : '#FFFFFF';
    ctx.font = 'bold 18px IBM Plex Sans KR, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(meta.title, barX, y);

    ctx.fillStyle = isLight ? '#059669' : '#FFD466';
    ctx.font = 'bold 15px IBM Plex Sans KR, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${winnerName} ${winnerPct}%`, w - 90, y);

    ctx.fillStyle = isLight ? '#436B5C' : '#B4C9BE';
    ctx.font = '14px IBM Plex Sans KR, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${meta.posName} ${posPct}%`, barX, y + 30);
    ctx.textAlign = 'right';
    ctx.fillText(`${meta.negName} ${negPct}%`, w - 90, y + 30);

    ctx.fillStyle = isLight ? '#D9E7E0' : '#182A23';
    roundRect(ctx, barX, barY, barW, barH, 9);
    ctx.fill();

    ctx.fillStyle = meta.color;
    if (isPos) {
      roundRect(ctx, barX, barY, barW * (posPct / 100), barH, 9);
    } else {
      roundRect(ctx, barX + barW * (posPct / 100), barY, barW * (negPct / 100), barH, 9);
    }
    ctx.fill();

    ctx.fillStyle = isLight ? '#091813' : '#FFFFFF';
    ctx.fillRect(barX + barW / 2 - 1, barY - 4, 2, barH + 8);
  });

  ctx.fillStyle = isLight ? '#436B5C' : '#B4C9BE';
  ctx.font = '14px IBM Plex Mono, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('성격 나침반 | PERSONALITY LAB', w / 2, h - 50);

  const link = document.createElement('a');
  link.download = `성격나침반_진단리포트_${fullType}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
  showToast('결과 이미지(PNG)가 저장되었습니다!');
}

function roundRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

/* ------------------ TOAST LOGIC ------------------ */
function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('active');
  setTimeout(() => toast.classList.remove('active'), 2500);
}

/* ------------------ AUDIO TOGGLE ------------------ */
const btnToggleSound = document.getElementById('btn-toggle-sound');
if (btnToggleSound) {
  btnToggleSound.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    const soundIcon = document.getElementById('sound-icon');
    if (soundIcon) soundIcon.textContent = soundEnabled ? '🔊' : '🔇';
    showToast(soundEnabled ? '사운드가 켜졌습니다' : '사운드가 음소거되었습니다');
  });
}

/* ------------------ MOBILE NAV MENU ------------------ */
const navToggleBtn = document.getElementById('btn-nav-toggle');
const navActionsEl = document.getElementById('nav-actions');

function closeNavMenu() {
  if (!navToggleBtn || !navActionsEl) return;
  navActionsEl.classList.remove('open');
  navToggleBtn.setAttribute('aria-expanded', 'false');
  navToggleBtn.setAttribute('aria-label', '메뉴 열기');
}

if (navToggleBtn && navActionsEl) {
  navToggleBtn.addEventListener('click', () => {
    const isOpen = navActionsEl.classList.toggle('open');
    navToggleBtn.setAttribute('aria-expanded', String(isOpen));
    navToggleBtn.setAttribute('aria-label', isOpen ? '메뉴 닫기' : '메뉴 열기');
  });

  // Close the mobile menu after any action inside it is triggered
  navActionsEl.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', closeNavMenu);
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 860) closeNavMenu();
  });
}

/* ------------------ BRAND LOGO KEYBOARD ACCESS ------------------ */
const navBrandBtn = document.getElementById('nav-brand-btn');
if (navBrandBtn) {
  navBrandBtn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      navBrandBtn.click();
    }
  });
}

/* ------------------ MODAL 1: ENCYCLOPEDIA ------------------ */
const modalEncyclopedia = document.getElementById('modal-encyclopedia');

function openEncyclopediaModal() {
  if (!modalEncyclopedia) return;
  playSound('click');
  renderEncyclopediaGrid('all');
  modalEncyclopedia.classList.add('active');
}

['btn-open-encyclopedia', 'nav-btn-encyclopedia'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('click', openEncyclopediaModal);
});

const btnCloseEncyclopedia = document.getElementById('btn-close-encyclopedia');
if (btnCloseEncyclopedia && modalEncyclopedia) {
  btnCloseEncyclopedia.addEventListener('click', () => {
    modalEncyclopedia.classList.remove('active');
  });
}

document.querySelectorAll('.enc-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.enc-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderEncyclopediaGrid(btn.dataset.group);
    playSound('click');
  });
});

function renderEncyclopediaGrid(group) {
  const grid = document.getElementById('encyclopedia-grid');
  grid.innerHTML = '';

  Object.keys(MBTI_DICTIONARY).forEach(code => {
    const item = MBTI_DICTIONARY[code];
    if (group !== 'all' && item.group !== group) return;

    const card = document.createElement('div');
    card.className = 'enc-item-card';
    card.innerHTML = `
      <div class="enc-code-title">${code}</div>
      <div class="enc-sub-title">${item.title}</div>
      <div class="enc-snippet">${item.desc.slice(0, 48)}...</div>
    `;
    card.addEventListener('click', () => {
      modalEncyclopedia.classList.remove('active');

      // Canonical characteristic profiles for encyclopedia previews
      const canonLeans = {
        ISTJ: { EI: -60, SN: 70, TF: 80, JP: 75, AT: 60 },
        ISFJ: { EI: -60, SN: 70, TF: -80, JP: 75, AT: 60 },
        INFJ: { EI: -60, SN: -80, TF: -70, JP: 75, AT: 60 },
        INTJ: { EI: -60, SN: -80, TF: 80, JP: 75, AT: 60 },
        ISTP: { EI: -60, SN: 70, TF: 80, JP: -75, AT: 60 },
        ISFP: { EI: -60, SN: 70, TF: -80, JP: -75, AT: 60 },
        INFP: { EI: -60, SN: -80, TF: -80, JP: -75, AT: 60 },
        INTP: { EI: -60, SN: -80, TF: 80, JP: -75, AT: 60 },
        ESTP: { EI: 70, SN: 70, TF: 80, JP: -75, AT: 60 },
        ESFP: { EI: 70, SN: 70, TF: -80, JP: -75, AT: 60 },
        ENFP: { EI: 75, SN: -80, TF: -80, JP: -75, AT: 70 },
        ENTP: { EI: 75, SN: -80, TF: 80, JP: -75, AT: 70 },
        ESTJ: { EI: 70, SN: 70, TF: 80, JP: 75, AT: 60 },
        ESFJ: { EI: 70, SN: 70, TF: -80, JP: 75, AT: 60 },
        ENFJ: { EI: 75, SN: -80, TF: -80, JP: 75, AT: 70 },
        ENTJ: { EI: 75, SN: -80, TF: 80, JP: 75, AT: 70 }
      };

      const leans = canonLeans[code] || { EI: 50, SN: -50, TF: -50, JP: -50, AT: 50 };
      renderResult(code, `${code}-A`, leans, {}, {}, false);
      showScreen('result');
    });
    grid.appendChild(card);
  });
}

/* ------------------ MODAL 2: COMPATIBILITY MATCHER ------------------ */
const modalCompat = document.getElementById('modal-compatibility');
const selectA = document.getElementById('compat-select-a');
const selectB = document.getElementById('compat-select-b');

function initCompatModal() {
  if (!selectA || !selectB) return;
  selectA.innerHTML = '';
  selectB.innerHTML = '';
  Object.keys(MBTI_DICTIONARY).forEach(code => {
    selectA.add(new Option(`${code} (${MBTI_DICTIONARY[code].title})`, code));
    selectB.add(new Option(`${code} (${MBTI_DICTIONARY[code].title})`, code));
  });
  selectA.value = 'ENFP';
  selectB.value = 'INTJ';
}
initCompatModal();

const btnOpenCompatibility = document.getElementById('btn-open-compatibility');
if (btnOpenCompatibility && modalCompat) {
  btnOpenCompatibility.addEventListener('click', () => {
    playSound('click');
    calculateCompatibility();
    modalCompat.classList.add('active');
  });
}

const btnCloseCompatibility = document.getElementById('btn-close-compatibility');
if (btnCloseCompatibility && modalCompat) {
  btnCloseCompatibility.addEventListener('click', () => {
    modalCompat.classList.remove('active');
  });
}

if (selectA && selectB) {
  selectA.addEventListener('change', calculateCompatibility);
  selectB.addEventListener('change', calculateCompatibility);
}

function calculateCompatibility() {
  if (!selectA || !selectB) return;
  const typeA = selectA.value;
  const typeB = selectB.value;
  const dataA = MBTI_DICTIONARY[typeA];
  const dataB = MBTI_DICTIONARY[typeB];

  let score = 70;
  if (dataA.bestMatch.includes(typeB)) score = 98;
  else if (dataA.worstMatch.includes(typeB)) score = 45;
  else {
    let matchCount = 0;
    for (let i = 0; i < 4; i++) {
      if (typeA[i] === typeB[i]) matchCount++;
    }
    score = 60 + matchCount * 9;
  }

  const box = document.getElementById('compat-result-box');
  if (!box) return;
  box.innerHTML = `
    <div class="compat-circle-score">${score}%</div>
    <div class="compat-title-txt">${typeA} × ${typeB} 궁합 분석</div>
    <div class="compat-desc-txt">
      <p><strong>• 두 유형의 궁합특성:</strong> ${dataA.title}와 ${dataB.title}의 만남입니다.</p>
      <p style="margin-top:8px;">${score >= 90 ? '🌟 천생연분의 시너지 결합입니다! 서로의 부족한 점을 채워주며 극적인 발전을 만들어냅니다.' : score >= 70 ? '👍 무난하고 따뜻한 유대를 형성할 수 있는 우호적인 관계입니다.' : '⚡ 서로의 차이점으로 인해 오해가 생길 수 있으므로 상대의 가치관을 경청하고 인정하는 배려가 요구됩니다.'}</p>
    </div>
  `;
}

/* ------------------ MODAL 3: ALGORITHM VERIFIER MODAL ------------------ */
const modalVerify = document.getElementById('modal-verify');

const btnOpenVerify = document.getElementById('btn-open-verify');
if (btnOpenVerify && modalVerify) {
  btnOpenVerify.addEventListener('click', () => {
    playSound('click');
    modalVerify.classList.add('active');
  });
}

const btnCloseVerify = document.getElementById('btn-close-verify');
if (btnCloseVerify && modalVerify) {
  btnCloseVerify.addEventListener('click', () => {
    modalVerify.classList.remove('active');
  });
}

[modalEncyclopedia, modalCompat, modalVerify].forEach(modal => {
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('active');
    });
  }
});

/* ------------------ SAFE LOCAL STORAGE HELPERS ------------------ */
function safeLocalStorageGet(key, fallback = null) {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch (e) {
    return fallback;
  }
}
function safeLocalStorageSet(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (e) {
    console.warn('localStorage set failed:', e);
  }
}
function safeLocalStorageRemove(key) {
  try {
    localStorage.removeItem(key);
  } catch (e) {
    console.warn('localStorage remove failed:', e);
  }
}

/* ------------------ DRAFT AUTO-SAVE & RESTORATION ENGINE ------------------ */
const DRAFT_KEY = 'mbti_test_draft';

function saveTestDraft() {
  const draft = {
    currentMode,
    activeQuestions,
    currentIndex,
    userAnswers,
    timestamp: Date.now()
  };
  safeLocalStorageSet(DRAFT_KEY, JSON.stringify(draft));
}

function clearTestDraft() {
  safeLocalStorageRemove(DRAFT_KEY);
  const banner = document.getElementById('draft-restore-banner');
  if (banner) banner.style.display = 'none';
}

function checkAndPromptRestoration() {
  const raw = safeLocalStorageGet(DRAFT_KEY);
  if (!raw) return;
  try {
    const draft = JSON.parse(raw);
    if (draft && Array.isArray(draft.activeQuestions) && draft.activeQuestions.length > 0) {
      const banner = document.getElementById('draft-restore-banner');
      if (banner) banner.style.display = 'flex';
    }
  } catch (e) {
    clearTestDraft();
  }
}

const btnRestoreYes = document.getElementById('btn-restore-yes');
if (btnRestoreYes) {
  btnRestoreYes.addEventListener('click', () => {
    try {
      const draft = JSON.parse(safeLocalStorageGet(DRAFT_KEY));
      if (draft && draft.activeQuestions) {
        currentMode = draft.currentMode || 'standard';
        activeQuestions = draft.activeQuestions;
        userAnswers = draft.userAnswers;
        currentIndex = draft.currentIndex || 0;
        playSound('click');
        showScreen('quiz');
        renderQuestion();
        showToast('이전 진행 문항을 성공적으로 불러왔습니다.');
      }
    } catch (e) {
      clearTestDraft();
    }
  });
}

const btnRestoreNo = document.getElementById('btn-restore-no');
if (btnRestoreNo) {
  btnRestoreNo.addEventListener('click', () => {
    playSound('click');
    clearTestDraft();
    showToast('새 검사를 시작합니다.');
  });
}

/* ------------------ DEEP LINKING & SHARE ENGINE ------------------ */
function initDeepLinkCheck() {
  const params = new URLSearchParams(window.location.search);
  const typeParam = params.get('type');
  if (typeParam) {
    const cleanType = typeParam.toUpperCase().trim();
    const baseCode = cleanType.split('-')[0];
    if (MBTI_DICTIONARY[baseCode]) {
      setTimeout(() => {
        lookupDirectType(cleanType);
      }, 100);
    }
  }
}

function updateURLWithType(fullType) {
  try {
    const url = new URL(window.location.href);
    url.searchParams.set('type', fullType);
    window.history.replaceState({}, '', url.toString());
  } catch (e) {}
}

const btnCopyLink = document.getElementById('btn-copy-link');
if (btnCopyLink) {
  btnCopyLink.addEventListener('click', () => {
    playSound('click');
    const fullType = (document.getElementById('result-type')?.textContent || '').trim();
    const shareUrl = `${window.location.origin}${window.location.pathname}?type=${encodeURIComponent(fullType)}`;
    navigator.clipboard.writeText(shareUrl).then(() => {
      showToast('🔗 결과 리포트 링크가 클립보드에 복사되었습니다!');
    }).catch(() => {
      showToast('링크 복사 실패: 브라우저 권한을 확인해주세요.');
    });
  });
}

const btnShareSNS = document.getElementById('btn-share-sns');
if (btnShareSNS) {
  btnShareSNS.addEventListener('click', () => {
    playSound('click');
    const fullType = (document.getElementById('result-type')?.textContent || '').trim();
    const title = (document.getElementById('result-title')?.textContent || '').trim();
    const shareUrl = `${window.location.origin}${window.location.pathname}?type=${encodeURIComponent(fullType)}`;
    
    if (navigator.share) {
      navigator.share({
        title: `성격 나침반 | ${fullType} ${title}`,
        text: `나의 MBTI 성향 리포트: ${fullType} (${title}) - 성격 나침반에서 확인해보세요!`,
        url: shareUrl
      }).catch(err => console.warn('Share cancelled', err));
    } else {
      navigator.clipboard.writeText(shareUrl).then(() => {
        showToast('🔗 공유 가능한 결과 링크가 복사되었습니다!');
      });
    }
  });
}

/* ------------------ DIRECT TYPE LOOKUP ENGINE ------------------ */
const btnDirectLookup = document.getElementById('btn-direct-lookup');
const selectDirectType = document.getElementById('direct-type-select');

if (btnDirectLookup && selectDirectType) {
  btnDirectLookup.addEventListener('click', () => {
    const selected = selectDirectType.value;
    if (!selected) {
      showToast('조회할 MBTI 유형을 선택해주세요.');
      return;
    }
    playSound('click');
    lookupDirectType(selected);
  });
}

function lookupDirectType(fullType) {
  const parts = fullType.toUpperCase().split('-');
  const typeCode = parts[0];
  const identityCode = parts[1] || 'A';
  const data = MBTI_DICTIONARY[typeCode];
  if (!data) return;

  const isE = typeCode.includes('E');
  const isS = typeCode.includes('S');
  const isT = typeCode.includes('T');
  const isJ = typeCode.includes('J');
  const isA = identityCode === 'A';

  const leans = {
    EI: isE ? 36 : -36,
    SN: isS ? 32 : -32,
    TF: isT ? 34 : -34,
    JP: isJ ? 35 : -35,
    AT: isA ? 30 : -30
  };

  clearTestDraft();
  showScreen('result');
  renderResult(typeCode, `${typeCode}-${identityCode}`, leans, {}, {}, false);
  updateURLWithType(`${typeCode}-${identityCode}`);
}

/* ------------------ 1:1 TYPE COMPARISON RADAR ENGINE ------------------ */
const modalCompare = document.getElementById('modal-compare');
const btnOpenCompare = document.getElementById('btn-open-compare');
const btnCloseCompare = document.getElementById('btn-close-compare');
const selectCompareA = document.getElementById('compare-select-a');
const selectCompareB = document.getElementById('compare-select-b');

function initCompareSelectors() {
  if (!selectCompareA || !selectCompareB) return;
  const types = Object.keys(MBTI_DICTIONARY);
  selectCompareA.innerHTML = '';
  selectCompareB.innerHTML = '';
  types.forEach(t => {
    const name = MBTI_DICTIONARY[t].title;
    selectCompareA.options.add(new Option(`${t} (${name})`, t));
    selectCompareB.options.add(new Option(`${t} (${name})`, t));
  });
  selectCompareA.value = 'ENFP';
  selectCompareB.value = 'INTJ';

  selectCompareA.addEventListener('change', updateComparisonView);
  selectCompareB.addEventListener('change', updateComparisonView);
}

function openCompareModal() {
  if (!modalCompare) return;
  playSound('click');
  modalCompare.classList.add('active');
  const currentType = (document.getElementById('result-type')?.textContent || 'ENFP').split('-')[0];
  if (MBTI_DICTIONARY[currentType] && selectCompareA) {
    selectCompareA.value = currentType;
    const best = MBTI_DICTIONARY[currentType].bestMatch.split(',')[0].trim();
    selectCompareB.value = MBTI_DICTIONARY[best] ? best : 'INTJ';
  }
  updateComparisonView();
}

['btn-open-compare', 'nav-btn-compare'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('click', openCompareModal);
});

if (btnCloseCompare && modalCompare) {
  btnCloseCompare.addEventListener('click', () => {
    modalCompare.classList.remove('active');
  });
}

function updateComparisonView() {
  if (!selectCompareA || !selectCompareB) return;
  renderComparisonRadar(selectCompareA.value, selectCompareB.value);
}

const COGNITIVE_LABEL_MAP = {
  Ne: 'Ne (외향직관)',
  Ni: 'Ni (내향직관)',
  Se: 'Se (외향감각)',
  Si: 'Si (내향감각)',
  Te: 'Te (외향사고)',
  Ti: 'Ti (내향사고)',
  Fe: 'Fe (외향감정)',
  Fi: 'Fi (내향감정)'
};

function renderComparisonRadar(typeA, typeB) {
  const canvas = document.getElementById('compare-radar-canvas');
  if (!canvas) return;

  const { ctx, w, h } = setupHDCanvas(canvas, 400, 310);
  const cx = w / 2, cy = h / 2;
  const radius = 100;

  ctx.clearRect(0, 0, w, h);

  const functions = ['Ni', 'Ne', 'Si', 'Se', 'Ti', 'Te', 'Fi', 'Fe'];
  const dataA = getCognitiveScoresForType(typeA);
  const dataB = getCognitiveScoresForType(typeB);

  // Background grid
  for (let r = 0.25; r <= 1.0; r += 0.25) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius * r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.stroke();
  }

  // Axes
  const total = functions.length;
  for (let i = 0; i < total; i++) {
    const angle = (i / total) * Math.PI * 2 - Math.PI / 2;
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(x, y);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.stroke();

    const { lx, ly, align, baseline } = getDirectionalTextPos(angle, cx, cy, radius + 14);
    ctx.fillStyle = '#F8FAFC';
    ctx.font = 'bold 11px "IBM Plex Sans KR", sans-serif';
    ctx.textAlign = align;
    ctx.textBaseline = baseline;
    const krLabel = COGNITIVE_LABEL_MAP[functions[i]] || functions[i];
    ctx.fillText(krLabel, lx, ly);
  }

  // Polygon A (Gold)
  drawRadarPoly(ctx, cx, cy, radius, functions, dataA, 'rgba(245, 158, 11, 0.35)', '#F59E0B');
  // Polygon B (Cyan)
  drawRadarPoly(ctx, cx, cy, radius, functions, dataB, 'rgba(20, 184, 166, 0.35)', '#14B8A6');

  // Summary Text
  const summaryBox = document.getElementById('compare-summary-box');
  if (summaryBox) {
    const metaA = MBTI_DICTIONARY[typeA];
    const metaB = MBTI_DICTIONARY[typeB];

    const codeA = dataA.primaryCode || 'Ne';
    const nameA = dataA.primaryName || '외향직관';
    const codeB = dataB.primaryCode || 'Ni';
    const nameB = dataB.primaryName || '내향직관';

    summaryBox.innerHTML = `
      <div class="compare-card-head">
        <div class="compare-type-tag type-a">
          <span class="dot"></span>
          <span class="type-code">${typeA}</span>
          <span class="type-name">${metaA.title}</span>
        </div>
        <div class="compare-vs-pill">VS</div>
        <div class="compare-type-tag type-b">
          <span class="dot"></span>
          <span class="type-code">${typeB}</span>
          <span class="type-name">${metaB.title}</span>
        </div>
      </div>

      <div class="compare-primary-grid">
        <div class="primary-card card-a">
          <div class="card-label">${typeA} 대표 주기능</div>
          <div class="card-val">${renderCogCodeBadge(codeA)} <span class="fn-name">${nameA}</span></div>
        </div>
        <div class="primary-card card-b">
          <div class="card-label">${typeB} 대표 주기능</div>
          <div class="card-val">${renderCogCodeBadge(codeB)} <span class="fn-name">${nameB}</span></div>
        </div>
      </div>

      <p class="compare-insight-desc">
        <strong>💡 심리 인지기능 통찰:</strong> 두 유형은 에너지 수집과 판단 메커니즘에서 고유한 기능 우선순위를 가집니다. 서로의 차이점을 이해하면 훨씬 깊은 공감과 효과적인 협업이 가능해집니다.
      </p>
    `;
  }
}

function drawRadarPoly(ctx, cx, cy, radius, functions, scores, fillStyle, strokeStyle) {
  const total = functions.length;
  ctx.beginPath();
  functions.forEach((fn, i) => {
    const val = (scores[fn] || 50) / 100;
    const angle = (i / total) * Math.PI * 2 - Math.PI / 2;
    const x = cx + radius * val * Math.cos(angle);
    const y = cy + radius * val * Math.sin(angle);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fillStyle = fillStyle;
  ctx.fill();
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  functions.forEach((fn, i) => {
    const val = (scores[fn] || 50) / 100;
    const angle = (i / total) * Math.PI * 2 - Math.PI / 2;
    const x = cx + radius * val * Math.cos(angle);
    const y = cy + radius * val * Math.sin(angle);

    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fillStyle = strokeStyle;
    ctx.fill();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1;
    ctx.stroke();
  });
}

function getCognitiveScoresForType(typeCode) {
  const map = {
    ENFP: { Ne: 95, Fi: 85, Te: 60, Si: 35, Ni: 65, Fe: 50, Ti: 45, Se: 55, primaryCode: 'Ne', primaryName: '외향 직관' },
    ENTP: { Ne: 95, Ti: 85, Fe: 60, Si: 35, Ni: 65, Te: 55, Fi: 45, Se: 50, primaryCode: 'Ne', primaryName: '외향 직관' },
    INFJ: { Ni: 95, Fe: 85, Ti: 60, Se: 35, Ne: 65, Fi: 50, Te: 45, Si: 55, primaryCode: 'Ni', primaryName: '내향 직관' },
    INTJ: { Ni: 95, Te: 85, Fi: 60, Se: 35, Ne: 65, Ti: 55, Fe: 45, Si: 50, primaryCode: 'Ni', primaryName: '내향 직관' },
    INFP: { Fi: 95, Ne: 85, Si: 60, Te: 35, Fe: 65, Ni: 50, Se: 45, Ti: 55, primaryCode: 'Fi', primaryName: '내향 감정' },
    INTP: { Ti: 95, Ne: 85, Si: 60, Fe: 35, Te: 65, Ni: 55, Se: 45, Fi: 50, primaryCode: 'Ti', primaryName: '내향 사고' },
    ENFJ: { Fe: 95, Ni: 85, Se: 60, Ti: 35, Fi: 65, Ne: 50, Te: 45, Si: 55, primaryCode: 'Fe', primaryName: '외향 감정' },
    ENTJ: { Te: 95, Ni: 85, Se: 60, Fi: 35, Ti: 65, Ne: 55, Fe: 45, Si: 50, primaryCode: 'Te', primaryName: '외향 사고' },
    ISTJ: { Si: 95, Te: 85, Fi: 60, Ne: 35, Se: 65, Ti: 50, Fe: 45, Ni: 55, primaryCode: 'Si', primaryName: '내향 감각' },
    ISFJ: { Si: 95, Fe: 85, Ti: 60, Ne: 35, Se: 65, Fi: 50, Te: 45, Ni: 55, primaryCode: 'Si', primaryName: '내향 감각' },
    ESTJ: { Te: 95, Si: 85, Ne: 60, Fi: 35, Ti: 65, Se: 50, Fe: 45, Ni: 55, primaryCode: 'Te', primaryName: '외향 사고' },
    ESFJ: { Fe: 95, Si: 85, Ne: 60, Ti: 35, Fi: 65, Se: 50, Te: 45, Ni: 55, primaryCode: 'Fe', primaryName: '외향 감정' },
    ISTP: { Ti: 95, Se: 85, Ni: 60, Fe: 35, Te: 65, Si: 50, Fi: 45, Ne: 55, primaryCode: 'Ti', primaryName: '내향 사고' },
    ISFP: { Fi: 95, Se: 85, Ni: 60, Te: 35, Fe: 65, Si: 50, Ti: 45, Ne: 55, primaryCode: 'Fi', primaryName: '내향 감정' },
    ESTP: { Se: 95, Ti: 85, Fe: 60, Ni: 35, Ne: 65, Te: 50, Fi: 45, Si: 55, primaryCode: 'Se', primaryName: '외향 감각' },
    ESFP: { Se: 95, Fi: 85, Te: 60, Ni: 35, Ne: 65, Fe: 50, Ti: 45, Si: 55, primaryCode: 'Se', primaryName: '외향 감각' }
  };
  return map[typeCode] || map.ENFP;
}

/* ------------------ MOBILE TOUCH SWIPE FOR TABS ------------------ */
function initTouchSwipeTabs() {
  const resultScreen = document.getElementById('screen-result');
  if (!resultScreen) return;

  let touchStartX = 0;
  let touchStartY = 0;

  resultScreen.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
  }, { passive: true });

  resultScreen.addEventListener('touchend', (e) => {
    const touchEndX = e.changedTouches[0].screenX;
    const touchEndY = e.changedTouches[0].screenY;
    const dx = touchEndX - touchStartX;
    const dy = touchEndY - touchStartY;

    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      const tabs = Array.from(document.querySelectorAll('.dashboard-tabs .d-tab'));
      const activeIdx = tabs.findIndex(t => t.classList.contains('active'));
      if (activeIdx < 0) return;

      if (dx < 0 && activeIdx < tabs.length - 1) {
        tabs[activeIdx + 1].click();
      } else if (dx > 0 && activeIdx > 0) {
        tabs[activeIdx - 1].click();
      }
    }
  }, { passive: true });
}

/* ------------------ GLOBAL MODAL ACCESSIBILITY ------------------ */
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (modalEncyclopedia && modalEncyclopedia.classList.contains('active')) {
      modalEncyclopedia.classList.remove('active');
    }
    if (modalCompare && modalCompare.classList.contains('active')) {
      modalCompare.classList.remove('active');
    }
  }
});

[modalEncyclopedia, modalCompare].forEach(modal => {
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('active');
      }
    });
  }
});

function initEvidenceCardToggle() {
  const btnToggle = document.getElementById('btn-toggle-evidence');
  const collapseBody = document.getElementById('evidence-collapse-body');
  if (!btnToggle || !collapseBody) return;

  btnToggle.addEventListener('click', () => {
    playSound('click');
    const isHidden = collapseBody.style.display === 'none';
    collapseBody.style.display = isHidden ? 'block' : 'none';
    btnToggle.classList.toggle('expanded', isHidden);
    btnToggle.setAttribute('aria-expanded', isHidden ? 'true' : 'false');
    const lbl = btnToggle.querySelector('.toggle-lbl');
    if (lbl) lbl.textContent = isHidden ? '접기' : '상세 보기';
  });

  btnToggle.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      btnToggle.click();
    }
  });
}

function initGaugesCardToggle() {
  const btnToggle = document.getElementById('btn-toggle-gauges');
  const collapseBody = document.getElementById('gauges-collapse-body');
  if (!btnToggle || !collapseBody) return;

  btnToggle.addEventListener('click', () => {
    playSound('click');
    const isHidden = collapseBody.style.display === 'none';
    collapseBody.style.display = isHidden ? 'block' : 'none';
    btnToggle.classList.toggle('expanded', isHidden);
    btnToggle.setAttribute('aria-expanded', isHidden ? 'true' : 'false');
    const lbl = btnToggle.querySelector('.toggle-lbl');
    if (lbl) lbl.textContent = isHidden ? '접기' : '상세 보기';
  });

  btnToggle.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      btnToggle.click();
    }
  });
}

/* ------------------ MBTI VALIDATION SURVEY (NETLIFY FORMS) ------------------ */
function initSurveyForm() {
  const form = document.getElementById('mbti-survey-form');
  if (!form) return;

  const btnSubmit = document.getElementById('btn-survey-submit');
  const successBox = document.getElementById('survey-success-box');

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const hiddenResult = document.getElementById('survey-hidden-test-result');
    if (hiddenResult && !hiddenResult.value) {
      const typeEl = document.getElementById('result-type');
      if (typeEl) hiddenResult.value = typeEl.textContent.trim();
    }

    if (btnSubmit) {
      btnSubmit.disabled = true;
      btnSubmit.style.opacity = '0.7';
    }

    const formData = new FormData(form);
    const bodyString = new URLSearchParams(formData).toString();

    fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: bodyString,
    })
      .then(() => {
        form.style.display = 'none';
        if (successBox) successBox.style.display = 'block';
        if (typeof showToast === 'function') {
          showToast('🎯 소중한 설문 의견이 전송되었습니다! 감사합니다.');
        }
      })
      .catch((err) => {
        console.error('Netlify form submission error:', err);
        form.style.display = 'none';
        if (successBox) successBox.style.display = 'block';
      })
      .finally(() => {
        if (btnSubmit) {
          btnSubmit.disabled = false;
          btnSubmit.style.opacity = '1';
        }
      });
  });
}

/* ------------------ APP INITIALIZATION ------------------ */
document.addEventListener('DOMContentLoaded', () => {
  checkAndPromptRestoration();
  initCompareSelectors();
  initTouchSwipeTabs();
  initDeepLinkCheck();
  initEvidenceCardToggle();
  initGaugesCardToggle();
  initSurveyForm();
});


