# AMC 이미지 및 오디오 자산 명세표

모든 첨부 자료는 원본 비율을 유지한 WebP 품질 94 복사본으로 배치했다. 원본 파일에는 수정하지 않았다. 아래 해상도는 제공본과 변환본이 같다. WebP는 품질 및 배포 용량 균형을 위한 압축본이다.

| 이미지 번호 | 저장 경로 | 해상도·비율 | 화면/위치 | 상태 및 크롭 조건 |
|---|---|---|---|---|
| 1 | assets/images/maps/cardium.webp | 1536 × 1152 / 4:3 | 인트로 배경, 연표 이미지, 지도 핵심 | 제공 1000015009.png; 지도에서는 무크롭 |
| 2 | assets/images/events/opiel-cctv.webp | 1536 × 1051 / 약 1.46:1 | 관제실 우측 대표 이미지, 관찰 장치 및 개체 격리 기록(프로필 얼굴 중심 크롭) | 제공 1000014946.jpg; 얼굴 중심, 카메라 프레임 유지 |
| 3 | assets/images/characters/stigma-male.webp | 1536 × 1536 / 1:1 | 스티그마 소개 좌측 | 제공 1000015030.jpg; 얼굴 성흔 보존 |
| 4 | assets/images/characters/stigma-female.webp | 1536 × 1536 / 1:1 | 스티그마 소개 우측 | 제공 1000015031.jpg; 얼굴 성흔 보존 |
| 5 | assets/images/locations/sector-01.webp | 1216 × 832 / 약 1.46:1 | 지도 1번 선택 | 제공 1000015010.png; 방벽과 도시 중심 |
| 6 | assets/images/locations/sector-02.webp | 1216 × 832 / 약 1.46:1 | 지도 2번 선택 | 제공 1000015011.png; 발전·농업 시설 |
| 7 | assets/images/locations/sector-03.webp | 1216 × 832 / 약 1.46:1 | 지도 3번 선택 | 제공 1000015012.png; 수중 수용시설 중심 |
| 8 | assets/images/locations/sector-04.webp | 1216 × 832 / 약 1.46:1 | 지도 4번 선택 | 제공 1000015013.png; 산업 시설 |
| 9 | assets/images/characters/opiel.webp | 1051 × 1536 / 약 2:3 | 개체 목록 및 상세 인격형, 홈 순환용 등록 데이터(현재 비활성) | 제공 1000014983.jpg; 얼굴·눈·복장 보존, 전체 이미지 확대 가능 |
| 10 | assets/images/events/opiel-rupture.webp | 1051 × 1536 / 약 2:3 | 관찰 폭주화, 오피엘 기록, 가이아 연표 폭주 기록 | 제공 1000014984.jpg; 꽃 머리의 실루엣 보존 |
| 11 | assets/images/characters/opiel-origin.webp | 1216 × 832 / 약 1.46:1 | AMC-027 개체 목록 대표 및 식별 기록 원형 탭 | 제공 1000014981.png; 양귀비 꽃 중심 3:4 프레임 크롭, 확대 시 원본 비율 |
| 12 | assets/images/events/opiel-water.webp | 1051 × 1536 / 약 2:3 | 관찰 시뮬레이션 깨끗한 물 제공 반응 | 제공 1000014982.jpg; 1:1 프레임에서 표정 및 물병 중심 크롭 |
| 11 | assets/images/locations/sector-00.svg | 1216 × 832 / 약 1.46:1 | 지도 0번 선택 | 직접 코드 제작한 개념 도면, 공식 건물 외형 아님 |
| 12 | assets/images/ui/amc-mark.svg | 벡터 / 1:1 | 인트로, 관제바, 가이아 연표 AMC 설립 | 직접 제작한 AMC 인터페이스용 기하학 문장 |

## 추가 이미지(선택, 현재 사이트는 누락 자산 없이 작동)
### A. 0번 구역 중앙 AMC 복합시설
- 파일: assets/images/locations/sector-00.webp (1216×832 또는 1824×1248).
- 용도: 0번 구역 개념 도면 대체. 중앙 구역의 정식 외형이 확정된 뒤 적용한다.
- 그림체: 제공된 1~4번 구역 이미지의 애니메이션 배경 미술, 금속·콘크리트 구조물 계열.
- 생성 프롬프트: atmospheric anime background art, high-angle aerial establishing shot of a vast circular fortified central research complex at the heart of a supercontinent, concentric defensive walls and research facility blocks, clean futuristic architecture, cold muted cyan and slate grey lighting, layered depth and subtle distant haze, very fine architectural details, human-scale structures demonstrating enormous size, no prominent characters, no text, no logos, no watermarks, wide landscape composition.
- 적용: 생성 후 world.js의 sectors[0].img를 위 경로로 바꾸고 sector-tag와 이미지 alt의 '개념 도면' 표기를 새 이미지 용도로 수정.

### B. 가이아 대격변 사건 이미지
- 파일: assets/images/events/gaia-event.webp (1536×1024, 3:2).
- 용도: 연표 1번 선택 시 원본 지도 대신 별도 사건 CG를 표시할 수 있는 확장 자산. 현 버전 필수 아님.
- 생성 프롬프트: dramatic anime environment illustration, distant aerial viewpoint over an ancient coastline at the moment of a continental upheaval, vast tectonic fractures, ocean waves reclaiming submerged land and newly risen landmasses, somber desaturated teal and ash palette, scattered cold light through storm clouds, immense scale, no close-up human figures, no text, no watermark, cinematic panorama.
- 적용: HTML history-art 이미지 또는 연표별 이미지를 data/world.js에 정의하는 기능과 연결한다.

## 오디오 자산 명세표
모든 MP3는 제공된 설정을 기반으로 합성한 독립 오리지널 음원이다. 다른 게임의 OST, 샘플, 캐릭터 음성, 저작권 음원을 사용하지 않았다. 주파수 합성, 필터, 엔벨로프, 스테레오 패닝 및 원형 딜레이를 사용했다.

| 파일 | 길이(렌더 기준) | 용도 |
|---|---:|---|
| assets/audio/bgm/last-wall.mp3 | 33.10초 | 관제실 / 가이아, 58 BPM 어두운 패드·벨·베이스 |
| assets/audio/bgm/beneath-cardium.mp3 | 28.24초 | 지도 / 스티그마, 68 BPM 추적 분위기 |
| assets/audio/bgm/crimson-petal.mp3 | 23.41초 | 오피엘 / 기밀 기록, 82 BPM 긴장 모티프 |
| assets/audio/bgm/after-the-wall.mp3 | 26.67초 | 엔딩, 54 BPM 잔향 있는 느린 화성 |
| assets/audio/ambience/terminal.mp3 | 12초 | 중앙 관제·격리실 저주파 공명 |
| assets/audio/ambience/residential.mp3 | 12초 | 생활 구역 배경 공기 |
| assets/audio/ambience/production.mp3 | 12초 | 생산시설 구동음 |
| assets/audio/ambience/abyss.mp3 | 12초 | 수중시설 깊은 공명 |
| assets/audio/ambience/processing.mp3 | 12초 | 처리시설 산업 공명 |
| assets/audio/sfx/boot.mp3 | 1.50초 | 부팅 |
| assets/audio/sfx/select.mp3 | 약 0.230초 | BUS SWITCH #01, 음높이 11% 하향 |
| assets/audio/sfx/transfer.mp3 | 약 0.230초 | 동일한 BUS SWITCH 전환음 |
| assets/audio/sfx/unlock.mp3 | 1.55초 | 저장·해금 |
| assets/audio/sfx/alarm.mp3 | 1.15초 | 가상 폭주 경고 |
| assets/audio/sfx/response.mp3 | 0.75초 | 관찰 반응 |
| Web Audio API FM 합성 | 동적 | 관찰 반응 및 경고음, 실제 분석기 파형 |
| 브라우저 한국어 음성 합성 | 동적 | 가이아 연표 기계식 관제 브리핑 (남성 표준 음성 우선, 음높이 0.62/0.66·속도 0.86, 기기 한국어 음성 필요, 파일 미제작) |

반복 재생을 위해 원형 딜레이 및 패드 꼬리를 루프 시작점에 반영했다. MP3 인코더의 gapless 정보 지원은 브라우저별로 다를 수 있다. 실제 가청 청취/스피커 환경 평가는 하지 못했으므로 재생 후 음량 및 취향에 따라 조절을 권장한다.

## V1.4 추가 코드 자산
- `atlas3d.js`: 기존 3D 지형 및 건축 모델(667,977 렌더 정점, 2,014 건물·256 고층) 유지.
- `data/stigma-mesh.js`: 참고 이미지 비율을 반영한 독립 3D 메시, 38,570 고유 정점 / 77,148 삼각형. 참고 이미지 자체는 배포하지 않음.
- `stigma3d.js`: 4단계 애니메이션, 장기 동기화, 공명 확산, 얼굴 및 양쪽 팔뚝 성흔.
- `software3d.js`: GPU 없는 환경에서도 실제 3D 회전이 가능한 깊이 버퍼 및 보간 조명 렌더러.
- `signal.js`: 기밀 및 엔딩의 움직이는 신호 손상 화면 (추후 이미지 대체 가능). 실제 그 분의 모습은 생성하지 않음.
- V1.4 때 select.mp3: 합성 0.23초, 패딩 포함 0.288초. transfer.mp3: 합성 0.37초, 패딩 포함 0.432초 (V1.5로 교체됨).
- 전체 WebP 10개 RIFF 청크 및 Pillow EXIF 검사: EXIF, XMP, ICC 없음. 기존 파일 재압축 없음. SVG 2개는 자체 작성한 벡터 그림.

## V1.5 변경 자산
- select.mp3 합성 0.20초(파일 0.252초), transfer.mp3 합성 0.30초(파일 0.360초). 초기 원본 MP3가 확인되지 않아 기존 벨 스타일로 재합성했고 기본음은 659Hz.
- 가이아 연표: cardium.webp, 신호 손상 Canvas, opiel-rupture.webp, amc-mark.svg를 기록별 표시.
- 추가 이미지 파일과 재압축 없음. 한국어 음성은 기기의 Web Speech API를 이용하며 별도 파일 없음. V1.8에서 남성·표준형 우선의 기계식 브리핑으로 변경.

V1.6: 웹 배포 이미지의 EXIF, XMP, ICC 및 PNG 텍스트/생성 메타데이터를 제외했다. 각 이미지의 CRT 텍스처는 CSS와 Canvas로 표시하며 원본에 적용하지 않는다.

V1.8: 검열 노이즈 타일은 직접 생성한 작은 PNG를 CSS 안에 포함한다. 브리핑 무전기 잡음은 Web Audio로 실시간 합성한다. 별도 이미지/음성 파일 추가 없음.

V1.9: 새 선택·전환음은 64/72ms 건조한 전자 펄스. 별도 물리 타격·금속 공명·저역층·잡음·잔향 없이 매끄러운 엔벨로프로 합성하며, Web Audio와 MP3 파일 모두 같은 파형식을 사용한다.

V1.10: 사용자가 선택한 BUS SWITCH #01(비주기성 디지털 신호)을 0.89배의 주파수로 낮춘 PCM을 적용. `data/touch-bus-switch.wav`는 48kHz mono 16bit 원본 마스터, 선택 및 전환 MP3는 그 마스터에서 인코딩. script.js의 내장 파형과 WAV PCM은 동일하다.
