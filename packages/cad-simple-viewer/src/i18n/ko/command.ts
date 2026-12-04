export default {
  ACAD: {
    '-hatch': {
      description: '리본 UI 없이 명령행 옵션으로 해치 채우기를 작성합니다'
    },
    '-layer': {
      description: '명령행 옵션으로 도면층을 관리합니다'
    },
    about: {
      description: 'mlightcad에 대한 정보를 표시합니다'
    },
    options: {
      description: '프로그램 설정을 사용자화합니다'
    },
    acadver: {
      description: '도면 데이터베이스 버전 식별자를 저장합니다(읽기 전용)'
    },
    annoallvisible: {
      description:
        '현재 주석 축척을 지원하지 않는 주석 객체의 표시 여부를 조정합니다'
    },
    angbase: {
      description: '현재 UCS를 기준으로 기준 각도 0의 방향을 설정합니다'
    },
    angdir: {
      description:
        '양의 각도를 시계 방향 또는 시계 반대 방향으로 측정할지 설정합니다'
    },
    array: {
      description:
        '객체의 사본을 직사각형, 극좌표 또는 경로 패턴으로 작성합니다',
      prompt: '객체 선택'
    },
    '-array': {
      description:
        '명령행 옵션으로 배열을 작성합니다(직사각형, 극좌표 또는 경로)',
      prompt: '객체 선택'
    },
    arrayrect: {
      description: '선택한 객체의 직사각형 배열을 작성합니다',
      prompt: '객체 선택'
    },
    arraypolar: {
      description: '중심점 주위에 선택한 객체의 극좌표 배열을 작성합니다',
      prompt: '객체 선택'
    },
    arraypath: {
      description: '경로를 따라 선택한 객체의 배열을 작성합니다',
      prompt: '객체 선택'
    },
    arrayedit: {
      description: '연관 배열 객체와 소스 항목을 편집합니다',
      prompt: '배열 선택'
    },
    arrayclose: {
      description:
        '배열 소스 객체 변경을 저장하거나 취소하고 배열 편집 상태를 종료합니다'
    },
    arrayassociativity: {
      description:
        '새 배열이 기본적으로 연관인지 제어합니다(0 = 아니오, 1 = 예)'
    },
    arrayeditstate: {
      description: '도면이 배열 소스 편집 상태인지 나타냅니다(읽기 전용)'
    },
    arraytype: {
      description:
        'ARRAY 기본 유형을 설정합니다(0 = 직사각형, 1 = 경로, 2 = 극좌표)'
    },
    arc: {
      description: '호를 작성합니다'
    },
    aunits: {
      description: '각도의 표시 형식을 설정합니다'
    },
    auprec: {
      description: 'AUNITS와 함께 사용되는 각도의 표시 정밀도를 설정합니다'
    },
    bmpout: {
      description: 'BMP로 내보냅니다'
    },
    cannoscale: {
      description: '현재 주석 축척의 이름을 설정합니다'
    },
    cdxf: {
      description: '현재 도면을 DXF로 내보냅니다'
    },
    cpdf: {
      description: '현재 도면을 PDF로 내보냅니다'
    },
    '-cpdf': {
      description: '명령행 옵션을 사용하여 현재 도면을 PDF로 내보냅니다'
    },
    cecolor: {
      description: '새로 작성하는 객체의 현재 기본 색상을 설정합니다'
    },
    celtscale: {
      description: '새로 작성하는 객체의 선종류 축척 비율을 조정합니다'
    },
    celtype: {
      description: '새로 작성하는 객체의 선종류를 설정합니다'
    },
    celweight: {
      description: '새로 작성하는 객체의 기본 선가중치를 설정합니다'
    },
    cetransparency: {
      description: '새로 작성하는 객체의 투명도를 설정합니다'
    },
    cachefont: {
      description: '문자 렌더링을 위해 로컬 글꼴 파일을 IndexedDB에 캐시합니다'
    },
    circle: {
      description: '중심과 반지름으로 원을 하나 작성합니다'
    },
    clayer: {
      description: '새 객체 및 편집 작업에 사용할 현재 도면층을 설정합니다'
    },
    cmleaderstyle: {
      description: '현재 다중 지시선 스타일의 이름을 설정합니다'
    },
    cmlscale: {
      description: '여러 줄의 전체 폭을 조정합니다'
    },
    cmlstyle: {
      description: '현재 여러 줄 스타일의 이름을 설정합니다'
    },
    colortheme: {
      description:
        '사용자 인터페이스의 색상 테마(어둡게 또는 밝게)를 조정합니다'
    },
    commandpreview: {
      description: '특정 명령의 결과 미리보기를 표시할지 여부를 제어합니다'
    },
    commandline: {
      description: '명령행 창을 표시합니다'
    },
    commandlinehide: {
      description: '명령행 창을 숨깁니다'
    },
    comparehatch: {
      description: '도면 비교에 해치 객체를 포함할지 여부를 제어합니다'
    },
    compareprops: {
      description: '도면 간 차이로 식별할 비기하 특성 변경을 제어합니다'
    },
    comparercmargin: {
      description:
        '비교 도면에서 변경 세트 경계와 개정 구름 사이의 간격을 설정합니다'
    },
    comparetext: {
      description: '도면 비교에 문자 객체를 포함할지 여부를 제어합니다'
    },
    comparetolerance: {
      description:
        '두 도면을 비교할 때 사용하는 소수 자릿수 허용오차를 설정합니다'
    },
    copy: {
      description: '선택한 객체를 새 위치에 복제하여 복사합니다',
      prompt: '객체 선택'
    },
    copybase: {
      description: '지정한 기준점과 함께 선택한 객체를 클립보드로 복사',
      prompt: '객체 선택'
    },
    copyclip: {
      description: '선택한 객체를 클립보드로 복사',
      prompt: '객체 선택'
    },
    cursorsize: {
      description: '화면 크기에 대한 십자선의 크기(백분율)를 결정합니다'
    },
    cutclip: {
      description: '선택한 객체를 클립보드로 복사하고 도면에서 제거',
      prompt: '객체 선택'
    },
    pasteblock: {
      description: '클립보드의 객체를 블록으로 붙여넣기'
    },
    pasteclip: {
      description: '클립보드의 객체를 현재 도면에 붙여넣기'
    },
    pasteorig: {
      description: '원본 도면의 좌표를 사용하여 클립보드의 객체를 붙여넣기'
    },
    csvg: {
      description: '현재 도면을 SVG로 변환합니다'
    },
    chtml: {
      description: '현재 도면을 독립 실행형 오프라인 HTML 파일로 내보냅니다'
    },
    '-chtml': {
      description: '명령행 옵션을 사용하여 현재 도면을 HTML로 내보냅니다'
    },
    dimlinear: {
      description: '선형 치수를 작성합니다'
    },
    dimaligned: {
      description: '정렬된 선형 치수를 작성합니다'
    },
    dimradius: {
      description: '원 및 호의 반지름 치수를 작성합니다'
    },
    dimdiameter: {
      description: '원 및 호의 지름 치수를 작성합니다'
    },
    dimangular: {
      description: '각도 치수를 작성합니다'
    },
    dimarc: {
      description: '호 길이 치수를 작성합니다'
    },
    dimordinate: {
      description: '세로좌표 치수를 작성합니다'
    },
    dimcontinue: {
      description: '연속 치수를 작성합니다'
    },
    dimbaseline: {
      description: '기준선 치수를 작성합니다'
    },
    dimstyle: {
      description: '현재 치수 스타일의 이름을 설정합니다'
    },
    dwgname: {
      description: '현재 도면 파일의 이름을 저장합니다(읽기 전용)'
    },
    find: {
      description: '문자 검색 도킹 패널을 엽니다'
    },
    layer: {
      description: '도면층 관리자 도킹 패널을 열거나 닫습니다'
    },
    layouttab: {
      description: '모형 탭 및 배치 탭의 표시 여부를 제어합니다'
    },
    loginname: {
      description: '사용자의 로그인 이름을 표시합니다(읽기 전용)'
    },
    dynmode: {
      description: '커서 위치의 동적 입력 설정을 조정합니다'
    },
    dynprompt: {
      description: '동적 입력 툴팁의 프롬프트 표시를 조정합니다'
    },
    ellipse: {
      description: '축 끝점 또는 중심으로 타원 또는 타원형 호를 작성합니다'
    },
    erase: {
      description: '선택한 객체를 도면에서 삭제합니다',
      prompt: '객체 선택'
    },
    explode: {
      description: '복합 객체를 구성 요소 객체로 분해합니다',
      prompt: '분해할 객체 선택'
    },
    join: {
      description: '선, 호, 폴리선의 끝점을 결합하여 단일 객체를 만듭니다',
      prompt: '결합할 객체 선택'
    },
    extend: {
      description: '다른 객체의 모서리까지 객체를 연장합니다'
    },
    trim: {
      description: '다른 객체의 모서리에 맞게 객체를 자릅니다'
    },
    group: {
      description: '그룹이라고 하는 저장된 객체 집합을 만들고 관리합니다'
    },
    groupdisplaymode: {
      description:
        '그룹 선택이 켜져 있고 그룹 구성원이 선택된 경우 그립 표시 방식을 제어합니다'
    },
    '-bsearch': {
      description: '동일한 형상을 찾아 블록으로 변환합니다(명령행)',
      prompt: '검색할 객체 선택'
    },
    '-group': {
      description: '명령행 옵션으로 그룹을 만들고 관리합니다'
    },
    groupedit: {
      description: '그룹에 객체를 추가하거나 제거하거나 그룹 이름을 바꿉니다'
    },
    ungroup: {
      description: '객체와 그룹의 연결을 해제합니다'
    },
    extmax: {
      description:
        '모형 공간 도면 범위의 오른쪽 위 구석을 저장합니다(읽기 전용)'
    },
    extmin: {
      description:
        '모형 공간 도면 범위의 왼쪽 아래 구석을 저장합니다(읽기 전용)'
    },
    entout: {
      description: '선택한 객체의 병합된 미리보기 이미지를 내보냅니다',
      prompt: '객체 선택'
    },
    hideobjects: {
      description: '선택한 객체의 표시를 일시적으로 숨깁니다',
      prompt: '객체 선택'
    },
    imageattach: {
      description: '래스터 이미지를 현재 도면에 외부 참조로 부착합니다'
    },
    '-insert': {
      description: '블록 정의를 현재 도면에 삽입합니다(명령행)'
    },
    xattach: {
      description: 'DWG 또는 DXF 도면을 현재 도면에 외부 참조로 부착합니다'
    },
    gripcolor: {
      description:
        '선택한 객체에 표시되는 선택되지 않은 그립의 색상을 설정합니다'
    },
    griphot: {
      description: '선택된(핫) 그립의 색상을 설정합니다'
    },
    gripobjlimit: {
      description:
        '선택 세트가 지정한 객체 수를 초과하면 그립 표시를 억제합니다(0 = 제한 없음)'
    },
    grips: {
      description: '선택한 객체에 그립을 표시할지 여부를 조정합니다'
    },
    gripsize: {
      description: '그립 상자의 크기를 픽셀 단위로 설정합니다'
    },
    hatch: {
      description: '닫힌 영역 또는 선택한 객체를 해치 패턴으로 채웁니다'
    },
    pdfdim: {
      description: 'PDF에서 분해된 치수를 치수 객체로 되돌립니다',
      prompt: '치수가 있는 영역 선택'
    },
    pdfhatch: {
      description: 'PDF에서 선분으로 분해된 해치를 해치 객체로 되돌립니다',
      prompt: '해치 영역과 주변 경계선 선택'
    },
    pdftext: {
      description: 'PDF에서 분해된 문자 획을 문자 객체로 되돌립니다',
      prompt: '변환할 문자 획 선택'
    },
    pdfscale: {
      description: '알려진 거리로 가져온 PDF 형상의 축척을 보정합니다',
      prompt: '축척할 객체 선택'
    },
    pdfimport: {
      description:
        '[PDF 가져오기] 대화상자로 PDF 파일에서 벡터 형상을 가져옵니다'
    },
    '-pdfimport': {
      description: '명령행 옵션을 사용하여 PDF 파일에서 벡터 형상을 가져옵니다'
    },
    hpang: {
      description: '새로 작성하는 해치 패턴의 기본 각도(라디안)를 설정합니다'
    },
    hpassoc: {
      description: '새로 작성하는 해치가 연관인지 여부를 조정합니다'
    },
    hpbackgroundcolor: {
      description: '새로 작성하는 해치 패턴의 기본 배경색을 설정합니다'
    },
    hpcolor: {
      description: '새로 작성하는 해치의 기본 색상을 설정합니다'
    },
    hpdouble: {
      description: '사용자 정의 해치 패턴을 이중으로 할지 여부를 조정합니다'
    },
    hpislanddetection: {
      description:
        '새로 작성하는 해치 경계 내부의 아일랜드 처리 방법을 조정합니다'
    },
    hplayer: {
      description: '새로 작성하는 해치 및 채우기의 기본 도면층을 설정합니다'
    },
    hpname: {
      description:
        '이 세션에서 새로 작성하는 해치의 기본 패턴 이름을 설정합니다'
    },
    hpscale: {
      description: '새로 작성하는 해치 패턴의 기본 축척 비율을 설정합니다'
    },
    hpseparate: {
      description:
        '여러 경계에 대해 단일 해치 객체를 작성할지 개별 해치 객체를 작성할지 조정합니다'
    },
    hpquickpreview: {
      description:
        '해치 영역을 지정할 때 해치 미리보기를 표시할지 여부를 조정합니다'
    },
    hpquickprevtimeout: {
      description:
        '해치 미리보기 생성이 자동으로 취소되기 전의 최대 시간(초)을 설정합니다'
    },
    hptransparency: {
      description: '새로 작성하는 해치 및 채우기의 기본 투명도를 설정합니다'
    },
    insunits: {
      description:
        '삽입된 블록, 이미지 또는 외부 참조의 자동 축척을 위한 도면 단위를 지정합니다'
    },
    jpgout: {
      description: 'JPEG로 내보냅니다'
    },
    laycur: {
      description: '선택한 객체의 도면층 특성을 현재 도면층으로 변경합니다',
      prompt: '현재 도면층으로 변경할 객체 선택'
    },
    laydel: {
      description: '도면층과 해당 도면층의 모든 객체를 삭제합니다'
    },
    layerclose: {
      description: '도면층 특성 관리자를 닫습니다'
    },
    layerp: {
      description:
        '도면층 설정에 대한 마지막 변경 또는 변경 세트를 명령 취소합니다'
    },
    layfrz: {
      description: '선택한 객체의 도면층을 동결합니다',
      prompt: '동결할 도면층의 객체 선택'
    },
    layiso: {
      description: '선택한 객체의 도면층을 분리합니다',
      prompt: '분리할 도면층의 객체 선택'
    },
    laylck: {
      description: '선택한 객체의 도면층을 잠급니다',
      prompt: '잠글 도면층의 객체 선택'
    },
    layoff: {
      description: '선택한 객체의 도면층을 끕니다',
      prompt: '끌 도면층의 객체 선택'
    },
    layon: {
      description: '도면의 모든 도면층을 켭니다'
    },
    laythw: {
      description: '도면의 동결된 모든 도면층을 동결 해제합니다'
    },
    layulk: {
      description: '선택한 객체의 도면층 잠금을 해제합니다',
      prompt: '잠금 해제할 도면층의 객체 선택'
    },
    layuniso: {
      description: 'LAYISO로 숨기거나 잠근 도면층을 복원합니다'
    },
    line: {
      description: '점 사이에 직선 세그먼트를 그립니다'
    },
    log: {
      description: '콘솔에 디버그 정보를 기록합니다'
    },
    ltscale: {
      description: '도면의 전역 선종류 축척 비율을 설정합니다'
    },
    lunits: {
      description: '좌표 및 거리의 표시 형식을 설정합니다'
    },
    luprec: {
      description: 'LUNITS와 함께 사용되는 선형 단위의 표시 정밀도를 설정합니다'
    },
    lwdisplay: {
      description: '도면에 선가중치를 표시할지 여부를 조정합니다'
    },
    clearmeasurements: {
      description: '현재 배치에서 모든 측정을 제거합니다'
    },
    measurementvis: {
      description: '현재 배치의 측정을 표시하거나 숨깁니다'
    },
    measurementpanel: {
      description: '측정 팔레트를 엽니다'
    },
    measurementexport: {
      description: '측정을 사이드카 JSON 파일로 내보냅니다'
    },
    measurementimport: {
      description: '사이드카 JSON 파일에서 측정을 가져옵니다'
    },
    measurearea: {
      description: '선택한 객체 또는 점의 면적과 둘레를 계산합니다'
    },
    measureangle: {
      description: '두 선 또는 세 점 사이의 각도를 측정합니다'
    },
    measurearc: {
      description: '호 세그먼트의 길이를 측정합니다'
    },
    measuredistance: {
      description: '두 점 사이의 거리와 증분 값을 측정합니다'
    },
    measurecontinuous: {
      description:
        'Enter 또는 취소할 때까지 연속으로 점을 선택하여 연결된 거리를 측정합니다'
    },
    measurepoint: {
      description: '선택한 점의 X/Y 좌표를 측정합니다'
    },
    measurement: {
      description:
        '도면에서 영국식(인치) 또는 미터법 단위를 사용할지 설정합니다'
    },
    measurementcolor: {
      description: '측정 오버레이에 사용할 색상을 설정합니다'
    },
    mirrtext: {
      description:
        'MIRROR가 문자를 실제로 대칭할지 제어합니다. 0은 읽기 쉽게 유지, 1은 문자를 대칭합니다'
    },
    mirror: {
      description: '선택한 객체의 대칭 복사본을 작성합니다',
      prompt: '객체 선택'
    },
    modelbkcolor: {
      description: '모형 공간 도면 영역의 배경색을 설정합니다'
    },
    leader: {
      description: '주석을 형상에 연결하는 지시선을 작성합니다'
    },
    mleader: {
      description: '다중 지시선 객체를 작성합니다'
    },
    mleaderedit: {
      description: '다중 지시선에 지시선을 추가하거나 제거합니다'
    },
    mleadereditremove: {
      description: '다중 지시선에서 지시선을 제거합니다'
    },
    mline: {
      description: '여러 개의 평행선을 하나의 여러 줄 객체로 작성합니다'
    },
    stretch: {
      description: '교차 창으로 선택한 객체를 신축합니다',
      prompt: '교차 창으로 신축할 객체 선택'
    },
    move: {
      description: '선택한 객체를 변위 벡터만큼 이동합니다',
      prompt: '객체 선택'
    },
    objectscale: {
      description:
        '선택한 주석 객체에 지원되는 주석 축척을 추가하거나 삭제합니다',
      prompt: '주석 객체 선택'
    },
    fillet: {
      description: '객체의 모서리를 필렛합니다'
    },
    filletpolyarc: {
      description:
        'FILLET의 폴리선 옵션이 호 세그먼트를 필렛할지 여부를 제어합니다'
    },
    filletrad: {
      description: '2D 객체의 현재 필렛 반지름을 저장합니다'
    },
    chamfer: {
      description: '객체의 모서리를 모따기합니다'
    },
    chamfera: {
      description: 'CHAMMODE가 0일 때 첫 번째 모따기 거리를 설정합니다'
    },
    chamferb: {
      description: 'CHAMMODE가 0일 때 두 번째 모따기 거리를 설정합니다'
    },
    chamferc: {
      description: 'CHAMMODE가 1일 때 모따기 길이를 설정합니다'
    },
    chamferd: {
      description: 'CHAMMODE가 1일 때 모따기 각도를 설정합니다'
    },
    chammode: {
      description:
        'CHAMFER 입력 방법을 설정합니다: 0 = 두 거리, 1 = 길이와 각도'
    },
    offset: {
      description: '지정한 거리에 평행한 곡선, 폴리선 또는 원을 작성합니다'
    },
    mtext: {
      description: '여러 줄 문자 객체를 하나 작성합니다'
    },
    txt2mtxt: {
      description:
        '선택한 문자와 여러 줄 문자를 하나의 여러 줄 문자로 결합합니다',
      prompt: '문자 또는 여러 줄 문자 선택'
    },
    open: {
      description: '기존 도면 파일을 엽니다'
    },
    openprof: {
      description: '파일 열기 단계별 시간 프로파일을 콘솔에 기록할지 조정합니다'
    },
    openperf: {
      description:
        '마지막 도면 열기의 소요 시간이 표시된 열기 성능 팔레트를 엽니다'
    },
    orthomode: {
      description: '커서 이동을 수평 또는 수직 축으로 제한합니다'
    },
    osmode: {
      description:
        '비트 코드 값을 사용하여 실행 중인 객체 스냅 모드를 설정합니다'
    },
    pan: {
      description: '뷰 방향이나 배율을 변경하지 않고 뷰를 이동합니다'
    },
    paperbkcolor: {
      description: '도면 공간(배치) 도면 영역의 배경색을 설정합니다'
    },
    pdmode: {
      description: 'POINT 객체의 표시 방법을 조정합니다'
    },
    pdsize: {
      description: 'POINT 객체의 표시 크기를 설정합니다'
    },
    pickbox: {
      description: '객체 선택에 사용하는 선택 상자의 크기(픽셀)를 설정합니다'
    },
    pickstyle: {
      description: '그룹 선택 및 연관 해치 선택을 제어합니다'
    },
    pline: {
      description: '여러 점을 지정하여 폴리선을 작성합니다'
    },
    pngout: {
      description: 'PNG로 내보냅니다'
    },
    point: {
      description: '점을 작성합니다'
    },
    polaraddang: {
      description:
        '추가 극좌표 추적 각도를 세미콜론으로 구분된 목록으로 저장합니다'
    },
    polarang: {
      description: '극좌표 추적의 극좌표 각도 증분을 설정합니다'
    },
    polarmode: {
      description: '극좌표 및 객체 스냅 추적 설정을 조정합니다'
    },
    projmode: {
      description: '자르기 또는 연장의 현재 투영 모드를 설정합니다'
    },
    edgemode: {
      description:
        '자르기 또는 연장 시 절단 모서리와 경계 모서리를 자연스러운 형상까지 연장할지 여부를 조정합니다'
    },
    trimedges: {
      description:
        'TRIM 및 EXTEND의 빠른 모드에서 해치 패턴 선을 절단 모서리로 사용할지 여부를 조정합니다'
    },
    trimextendmode: {
      description:
        'TRIM 및 EXTEND에서 빠른 모드와 표준 모드 중 무엇을 사용할지 조정합니다'
    },
    polygon: {
      description: '중심/반지름 또는 한 모서리로 정다각형을 작성합니다'
    },
    qnew: {
      description: '새 도면을 시작합니다'
    },
    close: {
      description: '현재 도면을 닫습니다'
    },
    ray: {
      description: '한 점에서 시작하여 무한대로 연장되는 광선을 작성합니다'
    },
    rectang: {
      description: '반대쪽 구석 두 개를 지정하여 직사각형을 작성합니다'
    },
    regen: {
      description: '현재 도면을 다시 그립니다'
    },
    revcloud: {
      description: '구름형 수정 기호를 작성하거나 수정합니다'
    },
    ribbon: {
      description: '리본 창을 엽니다'
    },
    ribbonclose: {
      description: '리본 창을 닫습니다'
    },
    ribbonstate: {
      description: '리본 팔레트가 열려 있는지 닫혀 있는지 나타냅니다(읽기 전용)'
    },
    markuptext: {
      description: '문자 마크업 레이블을 배치합니다'
    },
    markupline: {
      description: '선 마크업을 작성합니다'
    },
    markuparrow: {
      description: '화살표 마크업을 작성합니다'
    },
    markupcloud: {
      description: '구름형 수정 기호 마크업을 작성합니다'
    },
    markuprect: {
      description: '직사각형 마크업을 작성합니다'
    },
    markupcircle: {
      description: '원 마크업을 작성합니다'
    },
    markuphighlight: {
      description: '강조 표시 직사각형 마크업을 작성합니다'
    },
    markupcallout: {
      description:
        '설명선을 작성합니다: 지시선 끝을 선택하고 문자 상자를 배치한 다음 문자를 입력합니다'
    },
    markupstamp: {
      description: '스탬프 또는 사용자 기호를 배치합니다'
    },
    markupvis: {
      description: '마크업을 표시하거나 숨깁니다'
    },
    clearmarkups: {
      description: '현재 배치의 모든 마크업을 지웁니다'
    },
    markupexport: {
      description: '마크업을 사이드카 JSON 파일로 내보냅니다'
    },
    markupimport: {
      description: '사이드카 JSON 파일에서 마크업을 가져옵니다'
    },
    markuppanel: {
      description: '마크업 팔레트를 엽니다'
    },
    rotate: {
      description: '선택한 객체를 기준점을 중심으로 회전합니다',
      prompt: '객체 선택'
    },
    scale: {
      description:
        '선택한 객체를 축척 후에도 비율이 유지되도록 확대 또는 축소합니다',
      prompt: '객체 선택'
    },
    select: {
      description: '객체를 선택합니다'
    },
    shortcutmenu: {
      description: '도면 영역에서 바로 가기 메뉴의 사용 가능 여부를 조정합니다'
    },
    shortcuttoolbar: {
      description: '플로팅 바로 가기 도구 모음을 표시합니다'
    },
    shortcuttoolbarhide: {
      description: '플로팅 바로 가기 도구 모음을 숨깁니다'
    },
    statusbar: {
      description: '응용프로그램 상태 표시줄의 표시를 제어합니다'
    },
    sketch: {
      description: '일련의 자유곡선 세그먼트를 작성합니다'
    },
    spline: {
      description: '조정점을 지정하여 부드러운 스플라인 곡선을 작성합니다'
    },
    textstyle: {
      description: '현재 문자 스타일의 이름을 설정합니다'
    },
    tilemode: {
      description: '모형 탭과 도면 공간 배치 중 어느 것이 활성인지 제어합니다'
    },
    trimmode: {
      description: '모따기 및 필렛에서 선택한 모서리를 자를지 여부를 제어합니다'
    },
    unitmode: {
      description: 'LUNITS가 건축 또는 분수일 때 좌표의 분수 표시를 조정합니다'
    },
    switchbg: {
      description: '도면 영역 배경을 흰색과 검은색 사이에서 전환합니다'
    },
    readingmode: {
      description:
        '읽기 모드를 전환합니다: 검토하기 쉽도록 흰색 캔버스에 검은색 선을 표시합니다'
    },
    unisolateobjects: {
      description: 'HIDEOBJECTS로 숨긴 모든 객체를 다시 표시합니다'
    },
    undo: {
      description: '마지막 데이터베이스 편집 작업을 명령 취소합니다',
      nothingToUndo: '명령 취소할 작업이 없습니다.'
    },
    redo: {
      description:
        '마지막으로 명령 취소한 데이터베이스 편집 작업을 명령 복구합니다',
      nothingToRedo: '명령 복구할 작업이 없습니다.'
    },
    xline: {
      description: '양방향으로 무한히 연장되는 구성선을 작성합니다'
    },
    zoom: {
      description: '모든 객체의 최대 범위를 표시하도록 줌합니다'
    },
    view: {
      description: '명명된 뷰를 작성, 복원 및 삭제하는 뷰 관리자를 엽니다'
    },
    newview: {
      description: '현재 화면 또는 윈도우에서 새 명명된 뷰를 작성합니다'
    },
    viewrestore: {
      description: '이름으로 명명된 뷰를 복원합니다'
    },
    ucsaxisang: {
      description:
        'UCS 명령의 X, Y 또는 Z 옵션으로 UCS를 축 중심으로 회전할 때의 기본 각도를 저장합니다'
    },
    ucsbase: {
      description:
        '직교 UCS 설정의 원점과 방향을 정의하는 UCS 이름을 저장합니다'
    },
    ucsfollow: {
      description:
        '한 UCS에서 다른 UCS로 변경할 때 평면 뷰를 생성할지 여부를 제어합니다'
    },
    ucsname: {
      description: '현재 뷰포트의 현재 좌표계 이름을 저장합니다(읽기 전용)'
    },
    ucsorg: {
      description: '현재 뷰포트의 현재 UCS 원점을 저장합니다(읽기 전용)'
    },
    ucsselectmode: {
      description:
        '그립으로 조작하기 위해 UCS 아이콘을 선택할 수 있는지 여부를 제어합니다'
    },
    ucsview: {
      description: '현재 UCS를 명명된 뷰와 함께 저장할지 여부를 결정합니다'
    },
    ucsvp: {
      description:
        '활성 뷰포트의 UCS를 고정할지, 현재 활성 뷰포트의 UCS를 따를지 결정합니다'
    },
    ucsxdir: {
      description: '현재 뷰포트의 현재 UCS X 방향을 저장합니다(읽기 전용)'
    },
    ucsydir: {
      description: '현재 뷰포트의 현재 UCS Y 방향을 저장합니다(읽기 전용)'
    },
    worlducs: {
      description: '현재 UCS가 WCS와 동일한지 여부를 나타냅니다(읽기 전용)'
    },
    ucs: {
      description: '현재 사용자 좌표계의 원점과 방향을 설정합니다'
    },
    ucsman: {
      description: '명명된 UCS 정의 및 UCS 아이콘 설정을 관리합니다'
    },
    ucsicon: {
      description: 'UCS 아이콘의 가시성, 배치, 모양 및 선택 가능 여부를 제어합니다'
    },
    shademode: {
      description:
        '현재 뷰포트에서 3D 메쉬의 음영 처리를 제어합니다(2D/3D 와이어프레임 또는 고라우드)'
    },
    vscurrent: {
      description:
        '현재 뷰포트의 비주얼 스타일을 설정합니다(2D 와이어프레임, 와이어프레임 또는 사실적)'
    }
  },
  USER: {}
}
