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

/* ------------------ AUTHENTIC 60 QUESTION BANK ------------------ */
const MASTER_QUESTIONS = [
  // ===== E / I (12) =====
  { axis: 'EI', dir: 1, text: '새로운 사람들과 대화를 시작하는 것은 나에게 쉬운 일이다.' },
  { axis: 'EI', dir: -1, text: '혼자만의 시간을 가질 때 비로소 진정한 에너지가 재충전된다.' },
  { axis: 'EI', dir: 1, text: '여러 사람과 어울리는 자리에 있으면 기운과 활력이 솟아난다.' },
  { axis: 'EI', dir: -1, text: '전화를 거는 것보다 문자 메시지나 메일로 소통하는 편이 훨씬 편하다.' },
  { axis: 'EI', dir: 1, text: '모임이나 모르는 사람들 앞에서도 자신을 주저 없이 먼저 소개한다.' },
  { axis: 'EI', dir: -1, text: '생각을 충분히 정리하고 가다듬은 후에 비로소 말하는 편이다.' },
  { axis: 'EI', dir: 1, text: '사교 활동이나 대화 중심의 자유로운 분위기를 즐긴다.' },
  { axis: 'EI', dir: -1, text: '관심의 중심이 되는 것이 부담스럽고 조용히 관찰하는 쪽을 선호한다.' },
  { axis: 'EI', dir: 1, text: '넓고 다양한 인맥을 넓히고 유지하는 데 가치를 둔다.' },
  { axis: 'EI', dir: -1, text: '소수의 친밀한 사람들과 깊은 관계를 맺는 것을 선호한다.' },
  { axis: 'EI', dir: 1, text: '바쁜 주말에 여러 약속을 소화하는 것이 활기차다.' },
  { axis: 'EI', dir: -1, text: '집에서 조용히 취미 활동을 하며 휴식하는 주말이 최고다.' },

  // ===== S / N (12) =====
  { axis: 'SN', dir: 1, text: '이론이나 추상적인 가능성보다 검증된 사례와 현실적인 데이터를 신뢰한다.' },
  { axis: 'SN', dir: -1, text: '비현실적이지만 창의적이고 상상력이 풍부한 아이디어에 매료된다.' },
  { axis: 'SN', dir: 1, text: '지금 눈앞의 현실적 문제와 실질적 과제 해결에 우선 집중한다.' },
  { axis: 'SN', dir: -1, text: '겉으로 드러난 사실보다 숨겨진 의미와 행간을 읽어내려 노력한다.' },
  { axis: 'SN', dir: 1, text: '기존의 성공적인 매뉴얼과 정해진 절차를 따르는 것이 안전하다.' },
  { axis: 'SN', dir: -1, text: '"만약에..."로 시작하는 미래의 다양한 시나리오를 구상하는 즐거움이 크다.' },
  { axis: 'SN', dir: 1, text: '대화할 때 구체적인 사실과 세부적인 묘사를 주로 활용한다.' },
  { axis: 'SN', dir: -1, text: '대화할 때 비유, 은유, 그리고 큰 그림이나 통찰을 주로 활용한다.' },
  { axis: 'SN', dir: 1, text: '직접 경험해보지 않은 수사학적 이론보다 상식과 직접 체험을 신뢰한다.' },
  { axis: 'SN', dir: -1, text: '상상속 세계나 이상적인 개념에 깊이 몰입하곤 한다.' },
  { axis: 'SN', dir: 1, text: '실용적이고 당장 일상에 적용 가능한 지식을 배우는 것이 좋다.' },
  { axis: 'SN', dir: -1, text: '세상의 근본적인 원리와 철학적 탐구에 흥미를 느낀다.' },

  // ===== T / F (12) =====
  { axis: 'TF', dir: 1, text: '결정을 내릴 때 개인의 기분보다 객관적 인과관계와 논리를 우선시한다.' },
  { axis: 'TF', dir: -1, text: '누군가 고민을 털어놓으면 지적 해결책보다 공감과 감정 표현이 먼저다.' },
  { axis: 'TF', dir: 1, text: '비판을 받더라도 그 내용이 논리적으로 타당하다면 크게 상처받지 않는다.' },
  { axis: 'TF', dir: -1, text: '옳고 그름을 다투는 것보다 사람 사이의 화합과 평화를 지키는 것이 더 중요하다.' },
  { axis: 'TF', dir: 1, text: '원칙과 공정함을 지키는 것이 사적인 사정을 봐주는 것보다 선행되어야 한다.' },
  { axis: 'TF', dir: -1, text: '상대방의 기분이 나빠지지 않도록 조심스럽고 다정하게 돌려서 표현한다.' },
  { axis: 'TF', dir: 1, text: '논쟁이나 정당한 토론에서 이성적인 결론을 도출하는 정직함을 좋아한다.' },
  { axis: 'TF', dir: -1, text: '영화나 타인의 이야기에 깊이 감정 이입하여 마음이 울컥해지곤 한다.' },
  { axis: 'TF', dir: 1, text: '문제가 생겼을 때 공감보다는 원인 분석과 즉각적인 해결 방안을 떠올린다.' },
  { axis: 'TF', dir: -1, text: '결정이 주변 사람들에게 어떤 정서적 영향을 미칠지 가장 깊이 고민한다.' },
  { axis: 'TF', dir: 1, text: '냉철하고 유능하다는 평가가 따뜻하다는 평가보다 더 큰 자부심을 준다.' },
  { axis: 'TF', dir: -1, text: '친절하고 따뜻한 원만한 분위기 속에서 업무 효율도 높아진다고 믿는다.' },

  // ===== J / P (12) =====
  { axis: 'JP', dir: 1, text: '여행이나 과제를 시작하기 전에 상세한 정돈과 계획을 세워둔다.' },
  { axis: 'JP', dir: -1, text: '예상치 못한 돌발 상황에서도 즉흥적인 융통성으로 유연하게 대처한다.' },
  { axis: 'JP', dir: 1, text: '할 일 목록(To-Do List)을 작성하고 하나씩 완수하는 데 자부심을 느낀다.' },
  { axis: 'JP', dir: -1, text: '정해진 틀에 얽매이기보다 당일의 기분과 흐름에 따라 자유롭게 움직인다.' },
  { axis: 'JP', dir: 1, text: '방이나 파일, 업무 환경을 항상 체계적으로 정돈해 둔다.' },
  { axis: 'JP', dir: -1, text: '마감 기한이 임박했을 때 비로소 최고 수준의 집중력과 에너지가 발휘된다.' },
  { axis: 'JP', dir: 1, text: '일의 시작 전 명확한 마감 시한과 단계별 일정을 수립해 둔다.' },
  { axis: 'JP', dir: -1, text: '결정을 서둘러 내리지 않고 마지막 순간까지 다양한 가능성을 열어둔다.' },
  { axis: 'JP', dir: 1, text: '약속 시간에 여유롭게 도착하며 즉흥적인 일정 변경을 좋아하지 않는다.' },
  { axis: 'JP', dir: -1, text: '갑작스러운 번개 모임이나 변경된 제안에 즐겁게 응하는 편이다.' },
  { axis: 'JP', dir: 1, text: '맡은 일은 마감 훨씬 전에 여유를 두고 깔끔하게 마무리해 놓는다.' },
  { axis: 'JP', dir: -1, text: '미리 짜인 빽빽한 일정표를 보면 답답함과 제약을 느낀다.' },

  // ===== A / T (Identity 12) =====
  { axis: 'AT', dir: 1, text: '지나간 실수나 실패에 대해 길게 아쉬워하거나 집착하지 않는다.' },
  { axis: 'AT', dir: -1, text: '타인의 시선이나 나에 대한 평가에 신경이 쓰이고 자주 걱정하곤 한다.' },
  { axis: 'AT', dir: 1, text: '정서적으로 평온하고 스트레스 상황에서도 쉽게 흔들리지 않는다.' },
  { axis: 'AT', dir: -1, text: '스스로의 능력에 대해 완벽주의적 불안을 느껴 자기검열을 자주 한다.' },
  { axis: 'AT', dir: 1, text: '자신의 결정에 대해 확신을 가지며 타인의 비판에 흔들림이 적다.' },
  { axis: 'AT', dir: -1, text: '작은 일에도 감정의 기복이 있거나 예민하게 반응할 때가 있다.' },
  { axis: 'AT', dir: 1, text: '새로운 도전에 직면해도 잘해낼 것이라는 자신감이 먼저 든다.' },
  { axis: 'AT', dir: -1, text: '상황이 잘못되면 내 탓이 아닐까 지레 염려하는 경향이 있다.' },
  { axis: 'AT', dir: 1, text: '과거의 일보다 현재와 미래의 건설적인 해결책에 집중한다.' },
  { axis: 'AT', dir: -1, text: '스트레스를 받으면 몸과 마음에 피로감이 즉각적으로 나타난다.' },
  { axis: 'AT', dir: 1, text: '스스로에 대해 만족하며 다른 사람과 나를 비교하지 않는다.' },
  { axis: 'AT', dir: -1, text: '목표를 이룬 후에도 더 잘할 수 있었는데 하는 아쉬움이 크게 남는다.' }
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
    stressCauses: '고립, 외로움, 삭막한 서류 작업과 억압적인 통제.',
    stressRemedy: '친한 친구들을 불러 맛있는 음식과 함께 실컷 수다 떨고 놀기.',
    bestMatch: 'ISTJ, ISFJ',
    worstMatch: 'INTJ, INFJ'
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

/* ------------------ INTRO COMPASS ANIMATION ------------------ */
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

function idleNeedle() {
  const needle = document.getElementById('needle-intro');
  if (!needle) return;
  let t = 0;
  setInterval(() => {
    t += 0.05;
    const deg = Math.sin(t) * 12;
    needle.style.transform = `rotate(${deg}deg)`;
  }, 60);
}
idleNeedle();

/* ------------------ MODE SELECTION ------------------ */
document.querySelectorAll('.mode-card').forEach(card => {
  card.addEventListener('click', () => {
    document.querySelectorAll('.mode-card').forEach(c => c.classList.remove('active'));
    card.classList.add('active');
    const radio = card.querySelector('input');
    if (radio) {
      radio.checked = true;
      currentMode = radio.value;
    }
    playSound('click');
  });
});

/* ------------------ QUESTION SLICING BY MODE ------------------ */
function prepareQuestions() {
  if (currentMode === 'quick') {
    const sliced = [];
    ['EI', 'SN', 'TF', 'JP'].forEach(axis => {
      const items = MASTER_QUESTIONS.filter(q => q.axis === axis);
      sliced.push(...items.slice(0, 4));
    });
    activeQuestions = shuffleQuestions(sliced);
  } else if (currentMode === 'standard') {
    const sliced = [];
    ['EI', 'SN', 'TF', 'JP'].forEach(axis => {
      const items = MASTER_QUESTIONS.filter(q => q.axis === axis);
      sliced.push(...items.slice(0, 8));
    });
    const atItems = MASTER_QUESTIONS.filter(q => q.axis === 'AT');
    sliced.push(...atItems.slice(0, 4));
    activeQuestions = shuffleQuestions(sliced);
  } else {
    activeQuestions = shuffleQuestions(MASTER_QUESTIONS);
  }
  userAnswers = new Array(activeQuestions.length).fill(null);
  currentIndex = 0;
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

  document.getElementById('progress-current').textContent = String(currentIndex + 1).padStart(2, '0');
  document.getElementById('progress-total').textContent = String(total).padStart(2, '0');
  document.getElementById('progress-fill').style.width = `${(currentIndex / total) * 100}%`;

  const remainingCount = total - currentIndex;
  const remMin = Math.ceil(remainingCount * 0.15);
  document.getElementById('time-estimate').textContent = `약 ${remMin}분 남음`;

  document.getElementById('axis-tag').textContent = '성향 질문';

  document.getElementById('question-index').textContent = `Q${currentIndex + 1}`;
  document.getElementById('question-text').textContent = q.text;

  document.querySelectorAll('.likert-btn').forEach(btn => {
    const val = Number(btn.dataset.value);
    btn.classList.toggle('selected', val === userAnswers[currentIndex]);
  });

  document.getElementById('btn-back').disabled = currentIndex === 0;
}

function selectAnswer(val) {
  userAnswers[currentIndex] = val;
  playSound('click');
  renderQuestion();

  setTimeout(() => {
    if (currentIndex < activeQuestions.length - 1) {
      currentIndex++;
      renderQuestion();
    } else {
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
  showScreen('intro');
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

/* ------------------ FINISH QUIZ & SCORING DIAGNOSTICS ------------------ */
function finishQuiz() {
  playSound('finish');

  const scores = { EI: 0, SN: 0, TF: 0, JP: 0, AT: 0 };
  const counts = { EI: 0, SN: 0, TF: 0, JP: 0, AT: 0 };

  activeQuestions.forEach((q, i) => {
    const val = userAnswers[i] ?? 0;
    scores[q.axis] += q.dir * val;
    counts[q.axis] += 1;
  });

  const leans = {};
  Object.keys(AXES).forEach(axisKey => {
    const maxVal = (counts[axisKey] || 1) * 2;
    const score = scores[axisKey];
    const lean = Math.max(-100, Math.min(100, (score / maxVal) * 100));
    leans[axisKey] = lean;
  });

  const eOrI = leans.EI >= 0 ? 'E' : 'I';
  const sOrN = leans.SN >= 0 ? 'S' : 'N';
  const tOrF = leans.TF >= 0 ? 'T' : 'F';
  const jOrP = leans.JP >= 0 ? 'J' : 'P';
  const aOrT = leans.AT >= 0 ? '-A' : '-T';

  const mbtiCore = `${eOrI}${sOrN}${tOrF}${jOrP}`;
  const fullType = `${mbtiCore}${aOrT}`;

  renderResult(mbtiCore, fullType, leans, scores, counts, true);
  showScreen('result');
}

/* ------------------ RENDER RESULT & DIAGNOSTICS ------------------ */
function renderResult(coreType, fullType, leans, scores = {}, counts = {}, isLiveUserTest = false) {
  const data = MBTI_DICTIONARY[coreType] || MBTI_DICTIONARY['ENFP'];
  const isA = fullType.endsWith('-A');
  lastRenderedLeans = { ...lastRenderedLeans, ...leans };

  document.getElementById('result-type').textContent = fullType;
  document.getElementById('result-title').textContent = data.title;
  document.getElementById('result-desc').textContent = data.desc;

  // Identity Badge
  const idBox = document.getElementById('result-identity-box');
  idBox.innerHTML = `
    <span class="id-badge">${isA ? '자기주도형 (-A)' : '신중형 (-T)'}</span>
    <span class="id-subtext">${isA ? 'Assertive Identity' : 'Turbulent Identity'}</span>
  `;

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
          <span class="pole-num">${negPercent}%</span>
          <span class="pole-name">${meta.negName}</span>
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
  renderLiveMathBreakdown(scores, counts, leans, coreType, isLiveUserTest);

  renderCognitiveStack(data.cognitive);
  drawRadarChart(data.cognitive.ratings);
}

/* ------------------ LIVE MATH BREAKDOWN RENDER ------------------ */
function renderLiveMathBreakdown(scores, counts, leans, coreType, isLiveUserTest) {
  const container = document.getElementById('live-math-breakdown');
  if (!container) return;
  container.innerHTML = '';

  if (!isLiveUserTest) {
    const notice = document.createElement('div');
    notice.style.marginBottom = '12px';
    notice.style.color = '#4ADE80';
    notice.style.fontWeight = 'bold';
    notice.innerHTML = `📌 ${coreType} 대표 성향 예시`;
    container.appendChild(notice);
  } else {
    const notice = document.createElement('div');
    notice.style.marginBottom = '12px';
    notice.style.color = '#FFD466';
    notice.style.fontWeight = 'bold';
    notice.innerHTML = `내 응답 기준 채점 내역`;
    container.appendChild(notice);
  }

  Object.keys(AXES).forEach(axisKey => {
    const axis = AXES[axisKey];
    const raw = scores[axisKey] ?? 0;
    const cnt = counts[axisKey] ?? (activeQuestions.filter(q => q.axis === axisKey).length || 1);
    const maxPoss = cnt * 2;
    const lean = leans[axisKey] ?? 0;
    const posPct = Math.round(50 + lean / 2);
    const negPct = 100 - posPct;

    const row = document.createElement('div');
    row.className = 'live-math-row';
    row.innerHTML = `
      <span>[${axisKey}] ${axis.posLabel} vs ${axis.negLabel}</span>
      <span>${isLiveUserTest ? `원시점수: ${raw > 0 ? '+' + raw : raw} / ${maxPoss} | ` : ''}${axis.pos}: ${posPct}% vs ${axis.neg}: ${negPct}%</span>
    `;
    container.appendChild(row);
  });
}

/* ------------------ COGNITIVE & RADAR ------------------ */
function renderCognitiveStack(cogData) {
  const container = document.getElementById('cognitive-stack');
  container.innerHTML = '';
  cogData.stack.forEach(item => {
    const [rank, name] = item.split(': ');
    const card = document.createElement('div');
    card.className = 'cog-card';
    card.innerHTML = `
      <div class="cog-rank">${rank}</div>
      <div class="cog-name">${name}</div>
    `;
    container.appendChild(card);
  });
}

function drawRadarChart(ratings) {
  const canvas = document.getElementById('radar-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  const cx = w / 2, cy = h / 2, r = 125;

  ctx.clearRect(0, 0, w, h);

  const keys = Object.keys(ratings);
  const total = keys.length;

  ctx.strokeStyle = 'rgba(74, 222, 128, 0.2)';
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
  }

  for (let i = 0; i < total; i++) {
    const angle = (i / total) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + r * Math.cos(angle), cy + r * Math.sin(angle));
    ctx.stroke();

    ctx.fillStyle = '#FFD466';
    ctx.font = 'bold 13px IBM Plex Mono';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const lx = cx + (r + 24) * Math.cos(angle);
    const ly = cy + (r + 24) * Math.sin(angle);
    ctx.fillText(keys[i], lx, ly);
  }

  ctx.beginPath();
  for (let i = 0; i < total; i++) {
    const score = ratings[keys[i]] || 50;
    const curR = (r * (score / 100));
    const angle = (i / total) * Math.PI * 2 - Math.PI / 2;
    const x = cx + curR * Math.cos(angle);
    const y = cy + curR * Math.sin(angle);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();

  ctx.fillStyle = 'rgba(255, 212, 102, 0.28)';
  ctx.fill();
  ctx.strokeStyle = '#FFD466';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  for (let i = 0; i < total; i++) {
    const score = ratings[keys[i]] || 50;
    const curR = (r * (score / 100));
    const angle = (i / total) * Math.PI * 2 - Math.PI / 2;
    const x = cx + curR * Math.cos(angle);
    const y = cy + curR * Math.sin(angle);

    ctx.beginPath();
    ctx.arc(x, y, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#34D399';
    ctx.fill();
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

function exportResultCard() {
  playSound('click');
  const fullType = (document.getElementById('result-type')?.textContent || 'MBTI').trim();
  const targetEl = buildExportCaptureNode();

  showToast('결과 이미지를 생성 중입니다...');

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

const btnOpenEncyclopedia = document.getElementById('btn-open-encyclopedia');
if (btnOpenEncyclopedia) {
  btnOpenEncyclopedia.addEventListener('click', openEncyclopediaModal);
}

const btnOpenEncyclopediaResult = document.getElementById('btn-open-encyclopedia-result');
if (btnOpenEncyclopediaResult) {
  btnOpenEncyclopediaResult.addEventListener('click', openEncyclopediaModal);
}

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

/* ------------------ ACCESSIBILITY CONTROLS (FONT & THEME) ------------------ */
const FONT_SIZES = ['normal', 'large', 'xlarge'];
const FONT_LABELS = {
  normal: '글자: 보통',
  large: '글자: 크게',
  xlarge: '글자: 매우크게'
};

const THEMES = ['dark', 'light', 'high-contrast'];
const THEME_LABELS = {
  dark: '다크',
  light: '라이트',
  'high-contrast': '고대비'
};
const THEME_ICONS = {
  dark: '🌙',
  light: '☀️',
  'high-contrast': '👁️'
};

let currentFontIdx = FONT_SIZES.indexOf(localStorage.getItem('mbti_font_size') || 'normal');
if (currentFontIdx < 0) currentFontIdx = 0;

let currentThemeIdx = THEMES.indexOf(localStorage.getItem('mbti_theme') || 'dark');
if (currentThemeIdx < 0) currentThemeIdx = 0;

function applyFontSize(fontMode) {
  document.documentElement.setAttribute('data-font-size', fontMode);
  const lbl = document.getElementById('font-size-label');
  if (lbl) lbl.textContent = FONT_LABELS[fontMode];
  localStorage.setItem('mbti_font_size', fontMode);
}

function applyTheme(themeMode) {
  document.documentElement.setAttribute('data-theme', themeMode);
  const lbl = document.getElementById('theme-label');
  const icon = document.getElementById('theme-icon');
  if (lbl) lbl.textContent = THEME_LABELS[themeMode];
  if (icon) icon.textContent = THEME_ICONS[themeMode];
  localStorage.setItem('mbti_theme', themeMode);
}

// Initial application
applyFontSize(FONT_SIZES[currentFontIdx]);
applyTheme(THEMES[currentThemeIdx]);

const btnToggleFont = document.getElementById('btn-toggle-font');
if (btnToggleFont) {
  btnToggleFont.addEventListener('click', () => {
    playSound('click');
    currentFontIdx = (currentFontIdx + 1) % FONT_SIZES.length;
    const nextFont = FONT_SIZES[currentFontIdx];
    applyFontSize(nextFont);
    showToast(`글자 크기: ${FONT_LABELS[nextFont].replace('글자: ', '')}`);
  });
}

const btnToggleTheme = document.getElementById('btn-toggle-theme');
if (btnToggleTheme) {
  btnToggleTheme.addEventListener('click', () => {
    playSound('click');
    currentThemeIdx = (currentThemeIdx + 1) % THEMES.length;
    const nextTheme = THEMES[currentThemeIdx];
    applyTheme(nextTheme);
    showToast(`테마: ${THEME_LABELS[nextTheme]} 모드`);
  });
}
