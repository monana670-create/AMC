// 홈 사진은 현재 첫 번째 한 장만 표시합니다. 향후 순환 기능을 사용할 때 true로 변경하세요.
window.AMC_HOME_SETTINGS = {carouselEnabled:false};
/* 이 파일에 새 개체를 등록하면 홈 이미지 순환 + 개체 목록 + 새 기록 화면에 자동 반영됩니다.
 * 사진은 assets/images/characters/ 또는 events/ 에 넣고 경로를 적으세요.
 * OPIEL의 상세 자료와 잠금 기능은 기존 world.js와 script.js에서 계속 관리합니다.
 */
window.AMC_SUBJECTS = [
  {
    id:"AMC-027", name:"OPIEL", title:"양귀비의 괴인", threat:"임시 HAZARD / 재분류 검토",
    cover:"assets/images/characters/opiel-origin.webp", coverAlt:"괴인화 이전의 오피엘 원형, 양귀비 꽃과 열매", coverPosition:"50% 42%", special:"opiel",
    images:[
      {src:"assets/images/events/opiel-cctv.webp",label:"ARCHIVED FOOTAGE",alt:"격리 기록의 오피엘",position:"58% 37%"},
      {src:"assets/images/characters/opiel.webp",label:"HUMAN FORM",alt:"인격형 오피엘",position:"center 22%"}
      /* 폭주화 일러스트는 원래 기밀 해금 체계를 유지하므로 홈 목록에는 등록하지 않음. */
    ]
  }
  /* 새 개체 예시 (주석 제거 후 쉼표와 함께 추가):
  ,{
    id:"AMC-XXX", name:"이름", title:"개체 제목", threat:"미지정",
    cover:"assets/images/characters/new-character.webp",
    images:[
      {src:"assets/images/characters/new-character.webp",label:"HUMAN FORM",alt:"개체 일러스트",position:"center 25%"},
      {src:"assets/images/events/new-record.webp",label:"ARCHIVED FOOTAGE",alt:"관찰 일러스트",position:"center"}
    ],
    summary:["개체에 대한 원본 설정을 여기에 작성하세요."]
  }
  */
];
