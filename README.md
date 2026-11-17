<!-- 생성 파일입니다. README.template.md 를 고친 뒤 node render.mjs 를 실행하세요. -->
# 유경동 공개 코드 읽기 안내

Unity·C# 게임 클라이언트 개발자 유경동([@yugd1211](https://github.com/yugd1211))의 공개 저장소에서 읽을 만한 줄을 골라 링크했습니다. 코드는 옮겨 오지 않았고, 링크는 모두 커밋을 고정했습니다.

현재 업무: CatJump(씨플레이). 업무 코드는 공개할 수 없어서 그 전에 만든 개인·팀 프로젝트만 다룹니다. 사례 설명은 [포트폴리오](https://yugd1211.github.io/)에 있습니다.

## 3분 읽기 순서

1. [StageManager.cs L93-L128](https://github.com/yugd1211/DarkShield/blob/2a779961ebef1861cef914dd2e66e244576283a4/DarkShield/Assets/02.Scripts/Stage/StageManager.cs#L93-L128): 분기 방으로 옮긴 뒤 고르지 않은 방과 지나온 방을 지우는 순서
2. [Note.cs L70-L79](https://github.com/KGAMeta8PreCollaboration/NT/blob/2ac25cb49dd99c5c24ff0281d24a6dfd65a0aca9/ProjectNT/Assets/03.Code/Scripts/Notes/Note.cs#L70-L79): 노트 위치를 오디오 시계의 진행률로 계산하는 이동
3. [LobbyManager.cs L57-L93](https://github.com/KGAMeta8PreCollaboration/JumacGame/blob/c6c662db6f3e9a0949b2b77d8e4bb05778e448d0/Project/Assets/03.Code/Scripts/Lobby/LobbyManager.cs#L57-L93): Firebase 구독을 같은 참조로 걸고 푸는 입장과 퇴장
4. [AchieveCondition.cs L3-L34](https://github.com/yugd1211/IAmSurvivor/blob/fd7af99786472d094367a02da9d67c8db7660353/Assets/Scripts/Core/Visitor/AchieveCondition.cs#L3-L34): 업적 조건 종류와 판정식을 나눈 구조
5. [InventoryPresenter.cs L14-L38](https://github.com/KGAMeta8PreCollaboration/JumacGame/blob/c6c662db6f3e9a0949b2b77d8e4bb05778e448d0/Project/Assets/03.Code/Scripts/Inventory/Presenter/InventoryPresenter.cs#L14-L38): 인벤토리 모델과 화면을 이벤트로 잇는 배선

## 프로젝트별 읽을 곳

팀 프로젝트의 줄 범위는 `git blame` 기준으로 모든 줄이 제 계정인 곳만 걸었습니다. blame은 그 줄을 마지막으로 고친 사람을 보여 주는 자료이고, 설계에 누가 얼마나 기여했는지까지 증명하지는 않습니다. 한계 칸에는 지금 코드를 다시 읽으며 찾은 결함을 적었습니다.

### DARK SHIELD

3D 쿼터뷰 액션 로그라이트, Unity, 3인 팀, 2024.11~12. 제 범위는 스테이지·전투 흐름·상호작용·초기화입니다.[^ds] 플레이어 FSM, 적 AI, 오브젝트 풀은 팀원 코드여서 싣지 않았습니다.

| 파일 | 무엇을 왜 이렇게 설계했나 | 읽을 줄 | 알고 있는 한계 |
|---|---|---|---|
| StageManager.cs | 분기 포털에서 고르지 않은 형제 방을 찾아 지우려고, 이전 방 하나와 다음 방 여러 개를 가진 노드를 만들었습니다. | [L5-L45](https://github.com/yugd1211/DarkShield/blob/2a779961ebef1861cef914dd2e66e244576283a4/DarkShield/Assets/02.Scripts/Stage/StageManager.cs#L5-L45) | 지운 방을 가리키는 노드는 경로 길이만큼 남습니다. `Init()` L62가 `CreateStage()` L87에서 이미 넣은 시작 방을 한 번 더 넣어, 시작 방이 자기 다음 목록에도 들어갑니다. |
| StageManager.cs | 방은 프리팹을 통째로 Instantiate 하므로 다음 후보는 한 단계 앞만 만듭니다. 이동이 끝나면 형제 방과 이전 방을 Destroy 합니다. | [L93-L128](https://github.com/yugd1211/DarkShield/blob/2a779961ebef1861cef914dd2e66e244576283a4/DarkShield/Assets/02.Scripts/Stage/StageManager.cs#L93-L128) | 보스 방은 L107-L109에서 먼저 반환해 정리를 건너뜁니다. L98의 대입은 바로 앞 `Move`와 겹칩니다. 방 개수나 메모리를 잰 기록은 없습니다. |
| BattleStage.cs | 웨이브 종료, 강화 선택, 원소 획득을 코루틴 하나에서 차례로 기다린 뒤 클리어로 바꿉니다. 보상 오브젝트가 파괴되면 다음 단계로 넘어갑니다. | [L19-L46](https://github.com/yugd1211/DarkShield/blob/2a779961ebef1861cef914dd2e66e244576283a4/DarkShield/Assets/02.Scripts/Stage/BattleStage.cs#L19-L46) | 보상 오브젝트가 다른 경로로 파괴돼도 수령으로 처리됩니다. |
| Stage.cs, Portal.cs | 포털 프리팹은 모든 방이 함께 씁니다. 포털이 지금 방의 클리어 조건을 알지 않도록 통과 가능 여부만 `Func<bool>`로 묻게 했습니다. | [Stage L30-L40](https://github.com/yugd1211/DarkShield/blob/2a779961ebef1861cef914dd2e66e244576283a4/DarkShield/Assets/02.Scripts/Stage/Stage.cs#L30-L40), [Portal L52-L55](https://github.com/yugd1211/DarkShield/blob/2a779961ebef1861cef914dd2e66e244576283a4/DarkShield/Assets/02.Scripts/Interactable/Portal.cs#L52-L55) | 구독자가 둘 이상이면 마지막 반환값만 쓰입니다. 다음 방의 종류는 같은 파일 L25-L31에서 타입으로 직접 분기합니다. |
| GameManager.cs | 플레이어와 매니저의 준비가 각자의 Awake에 흩어져 있어 실행 순서에 따라 참조가 비었습니다. 생성과 초기화 순서를 `Init()` 한 곳에 적었습니다. | [L25-L46](https://github.com/yugd1211/DarkShield/blob/2a779961ebef1861cef914dd2e66e244576283a4/DarkShield/Assets/02.Scripts/Managers/GameManager.cs#L25-L46) | GameManager가 골드와 진행 플래그까지 들게 됐고 `FindObjectOfType` 호출이 남아 있습니다. |

### NT (Night Traveler)

VR 리듬게임, Unity, 9인 팀(저장소 README 기준)의 개발 팀장, 2025.02~04. 제 범위는 오디오와 노트 생성·이동, 에디터 데이터를 게임 데이터로 바꾸는 부분입니다. 곡 에디터, 타격 판정, Photon 멀티플레이는 팀원 코드입니다.

이 프로젝트의 링크는 최종 커밋 대신 제가 그 줄을 쓴 시점의 커밋에 고정했습니다. 최종 코드에서는 같은 자리에 팀원의 수정이 섞여 있어서, 모든 줄이 제 계정인 시점을 골랐습니다.[^nt]

| 파일 | 무엇을 왜 이렇게 설계했나 | 읽을 줄 | 알고 있는 한계 |
|---|---|---|---|
| AudioManager.cs | 프레임 시간과 오디오 재생 위치는 따로 흐릅니다. 시작 시각을 `dspTime`으로 한 번 정해 BGM `PlayScheduled`와 모든 노트 생성기에 같은 값을 넘깁니다. | [L70-L81](https://github.com/KGAMeta8PreCollaboration/NT/blob/b785d434602feb748b91ef1ae402591e29bfa645/ProjectNT/Assets/03.Code/Scripts/Notes/AudioManager.cs#L70-L81) | 음악과 노트의 오차를 5초마다 로그로 찍는 코드(L43-L51)는 있지만 그 값을 남긴 기록은 없습니다. L74와 L76에 실험하던 줄이 남아 있습니다. |
| NoteGenerator.cs | 시간순 목록에서 차례가 된 노트를 꺼내고, 목표 시각을 BGM 시작 시각에 곡 안의 시각을 더한 값으로 고정합니다(L58). 생성이 몇 프레임 늦어도 도착 시각은 그대로입니다. | [L34-L67](https://github.com/KGAMeta8PreCollaboration/NT/blob/b785d434602feb748b91ef1ae402591e29bfa645/ProjectNT/Assets/03.Code/Scripts/Notes/NoteGenerator.cs#L34-L67) | 당시에는 `Task.Delay(1)`이 프레임보다 촘촘하다고 봤는데 틀린 판단이었습니다. 메인 스레드에서는 프레임마다 재개됩니다. 취소 처리도 없습니다. |
| Note.cs | 위치를 매 프레임 더해 가지 않고 (현재 시각 - 생성 시각) / (목표 시각 - 생성 시각)으로 계산합니다. 어느 프레임에 그려도 위치가 시각으로 정해집니다. | [이동 L70-L79](https://github.com/KGAMeta8PreCollaboration/NT/blob/2ac25cb49dd99c5c24ff0281d24a6dfd65a0aca9/ProjectNT/Assets/03.Code/Scripts/Notes/Note.cs#L70-L79), [갱신 L101-L114](https://github.com/KGAMeta8PreCollaboration/NT/blob/2ac25cb49dd99c5c24ff0281d24a6dfd65a0aca9/ProjectNT/Assets/03.Code/Scripts/Notes/Note.cs#L101-L114) | 판정선을 지난 뒤에는 `Time.deltaTime`으로 직진합니다(L103-L109). 이후 팀원이 Short·Long 상속 구조로 리팩터링했습니다. |
| ProjectToLoadedData.cs | 에디터는 BPM 격자 좌표로 저장하고 게임은 초 단위로 읽습니다. 변환을 이 파일에 모아 에디터 형식이 바뀌어도 생성기는 손대지 않게 했습니다. | [L13-L34](https://github.com/KGAMeta8PreCollaboration/NT/blob/3e36a415db02359b8c82c60b1aaa5272aafd45eb/ProjectNT/Assets/03.Code/Scripts/Notes/ProjectToLoadedData.cs#L13-L34) | 처음 넣은 시점이라 롱노트 끝 시각은 0으로 두었고 상단 노트는 없습니다. 입력 검증이 없고, 결과를 필드 목록에 쌓아서 두 번 부르면 겹칩니다. 곡 중간의 BPM 변화는 다루지 않습니다. |

### Jumac (주막의 전설)

3D 모바일 소셜 게임, Unity와 Firebase, 팀 프로젝트, 2025.01. 제 범위는 인벤토리·상점, 로비 위치 공유, 랭킹입니다.[^jm] 로그인, 채팅, 미니게임 규칙, 전투는 팀원 코드입니다.

| 파일 | 무엇을 왜 이렇게 설계했나 | 읽을 줄 | 알고 있는 한계 |
|---|---|---|---|
| InventoryPresenter.cs | 장착 하나가 슬롯, 장비 아이콘, 저장값, 스탯에 모두 반영돼야 합니다. 화면의 요청은 모델로, 모델의 변경은 화면과 저장으로 가도록 이벤트를 한 곳에서 잇습니다. | [L14-L38](https://github.com/KGAMeta8PreCollaboration/JumacGame/blob/c6c662db6f3e9a0949b2b77d8e4bb05778e448d0/Project/Assets/03.Code/Scripts/Inventory/Presenter/InventoryPresenter.cs#L14-L38) | L16-L19에서 `FindObjectOfType`으로 네 객체를 찾습니다. L35의 익명 구독은 해제하지 않습니다. 추가·삭제 저장은 모델이 직접 해서 계층이 완전히 나뉘지 않았습니다. |
| LobbyManager.cs | 로비를 나간 뒤에도 Firebase 콜백이 남던 문제를 고쳤습니다. 구독할 때 쓴 참조를 보관해 같은 참조로 해제하고, 비정상 종료는 `OnDisconnect` 삭제에 맡깁니다. | [L57-L93](https://github.com/KGAMeta8PreCollaboration/JumacGame/blob/c6c662db6f3e9a0949b2b77d8e4bb05778e448d0/Project/Assets/03.Code/Scripts/Lobby/LobbyManager.cs#L57-L93) | 입장이 끝나기 전에 비활성화되면 참조가 null일 수 있습니다. |

### IAmSurvivor

2D 뱀서라이크, Unity, 1인 프로젝트, 2024.02~07.[^is]

| 파일 | 무엇을 왜 이렇게 설계했나 | 읽을 줄 | 알고 있는 한계 |
|---|---|---|---|
| AchieveCondition.cs | 처치 수, 무피격 승리, 체력 비율 승리처럼 조건이 서로 다릅니다. 조건 클래스는 목표값과 구독·알림을 맡고, 충족 판정식은 방문자 클래스 한 곳에 모았습니다. | [L3-L34](https://github.com/yugd1211/IAmSurvivor/blob/fd7af99786472d094367a02da9d67c8db7660353/Assets/Scripts/Core/Visitor/AchieveCondition.cs#L3-L34) | 조건 종류를 늘리면 방문자 인터페이스도 고쳐야 합니다. 판정식이 L24, L28, L32에서 싱글턴 매니저의 값을 직접 읽습니다. |
| AchieveCondition.cs | 처치 조건은 처치 수가 바뀔 때만 깨어나고, 목표에 닿으면 업적에 알린 뒤 구독을 끊습니다. 이미 달성한 조건은 구독하지 않습니다. | [L36-L57](https://github.com/yugd1211/IAmSurvivor/blob/fd7af99786472d094367a02da9d67c8db7660353/Assets/Scripts/Core/Visitor/AchieveCondition.cs#L36-L57) | 자동 테스트가 없습니다. |
| Achieve.cs | 업적은 조건의 알림을 받으면 자기 조건을 모두 다시 검사하고, 전부 맞으면 해금·알림·저장을 합니다. | [L38-L66](https://github.com/yugd1211/IAmSurvivor/blob/fd7af99786472d094367a02da9d67c8db7660353/Assets/Scripts/GamePlay/Achieve.cs#L38-L66) | 실제 업적 5개는 조건을 하나씩만 씁니다. 패배한 판에서도 승리 이벤트가 불려 무피격 조건이 맞을 수 있습니다. |
| Subject.cs | 알림을 받은 관찰자가 그 자리에서 구독을 끊으면 순회 중인 목록이 바뀝니다. 목록을 복사한 뒤 순회합니다. | [L18-L26](https://github.com/yugd1211/IAmSurvivor/blob/fd7af99786472d094367a02da9d67c8db7660353/Assets/Scripts/Core/Observer/Subject.cs#L18-L26) | 알림 한 번에 목록 하나를 새로 할당합니다. |

### MazeGame (C++)

Windows 콘솔 미로 탈출, C++, 1인 프로젝트.[^mz] Unity 이전 코드라 한 곳만 골랐습니다. 주석 일부는 저장 인코딩 때문에 GitHub에서 깨져 보입니다.

| 파일 | 무엇을 왜 이렇게 설계했나 | 읽을 줄 | 알고 있는 한계 |
|---|---|---|---|
| Map.cpp | 벽을 무작위로 놓으면 출구에 닿지 못하는 맵이 나옵니다. BFS로 출구 도달을 확인한 맵만 쓰고, 실패하면 다시 만듭니다. | [검사 L69-L102](https://github.com/yugd1211/MazeGame_ConsoleProject/blob/46e3a0756589529e79465987136a5e94d220d977/MazeGame/Map.cpp#L69-L102), [재생성 L10-L14](https://github.com/yugd1211/MazeGame_ConsoleProject/blob/46e3a0756589529e79465987136a5e94d220d977/MazeGame/Map.cpp#L10-L14) | 다시 만드는 횟수에 상한이 없습니다(L12). |

## 본인 작성 근거

각 저장소의 git 이력에서 `yugd1211`, `KyungDong Yoo`(GitHub 웹 계정), `yurudehd`(42서울 계정)가 제 계정입니다. 아래 숫자는 누가 썼는지에 대한 근거이고 작업량이나 품질을 뜻하지 않습니다.

커밋 수는 링크에 쓴 기준 커밋에서 닿는 이력만, 병합 커밋을 빼고 셌습니다. 병합한 사람이라는 이유로 팀원 코드를 제 것으로 세지 않으려는 기준입니다.

```sh
git rev-list --no-merges --count <기준 커밋>
git log --no-merges --format=%an <기준 커밋> | grep -cxE 'yugd1211|KyungDong Yoo|yurudehd'
```

| 저장소 | 기준 커밋(브랜치) | 병합 제외 전체 | 제 계정 |
|---|---|---|---|
| DARK SHIELD | 2a77996 (develop) | 237 | 100 |
| NT | 1f4a681 (develop) | 551 | 87 |
| Jumac | c6c662d (Develop) | 304 | 86 |
| IAmSurvivor | fd7af99 (main) | 120 | 120 |
| MazeGame | 46e3a07 (main) | 22 | 22 |

줄 단위 확인은 위 표의 모든 범위에서 `git blame -w -M -L <범위> <링크의 커밋> -- <파일>`을 돌려 작성자를 센 결과이고, 전 범위에서 모든 줄이 제 계정입니다.

[^ds]: 변경 맥락은 [지연 생성 b10e741](https://github.com/yugd1211/DarkShield/commit/b10e741ebcd8703359eeb34e2df87c7c19e20400), [정리 추가 d475539](https://github.com/yugd1211/DarkShield/commit/d475539ef3c7997efbe16179c0524be33c2e2ffd), [초기화 순서 4d11ffd](https://github.com/yugd1211/DarkShield/commit/4d11ffd57725fefe4f39f1bbfbafd3f4dc711225), [플레이어 생성을 GameManager로 옮긴 6c308eb](https://github.com/yugd1211/DarkShield/commit/6c308eb71a186c7e4f4122314c78835122b616df)에서 볼 수 있습니다.

[^nt]: 링크한 시점은 [오디오 시계 b785d43](https://github.com/KGAMeta8PreCollaboration/NT/commit/b785d434602feb748b91ef1ae402591e29bfa645), [판정선 통과 뒤 이동 2ac25cb](https://github.com/KGAMeta8PreCollaboration/NT/commit/2ac25cb49dd99c5c24ff0281d24a6dfd65a0aca9), [데이터 변환 3e36a41](https://github.com/KGAMeta8PreCollaboration/NT/commit/3e36a415db02359b8c82c60b1aaa5272aafd45eb)입니다. 진행률 이동은 [c4af792](https://github.com/KGAMeta8PreCollaboration/NT/commit/c4af792b14b225aa946f6884feccb76d5af5a964)에서 처음 넣었습니다. [최종 코드](https://github.com/KGAMeta8PreCollaboration/NT/tree/1f4a681a80ab9a1bfd38a6fe0f488ae75fb13dac/ProjectNT/Assets/03.Code/Scripts)의 같은 자리에는 팀원이 넣은 롱노트 끝 시각 보정, 스케줄러 호출, 상단 노트 변환, 주석 처리한 로그가 섞여 있습니다. 모든 브랜치를 합치면 병합을 뺀 커밋은 568개이고 그중 90개가 제 계정입니다.

[^jm]: 변경 맥락은 [인벤토리 구조 1adaf23](https://github.com/KGAMeta8PreCollaboration/JumacGame/commit/1adaf237f24df9a22f1c954a4347139c15b6f1b0), [구독 해제 첫 시도 a61adbf](https://github.com/KGAMeta8PreCollaboration/JumacGame/commit/a61adbfcd2f15dfc2e3a92bf607bd61b3ea6b4e7), [보관한 참조로 해제 03a28c8](https://github.com/KGAMeta8PreCollaboration/JumacGame/commit/03a28c838ad3a07eb4340b91a61e8fba0c6d7812)에서 볼 수 있습니다.

[^is]: 병합 커밋 20개를 더하면 140개이고 모두 제 계정입니다. 구조가 바뀐 순서는 [Observer 도입 260515f](https://github.com/yugd1211/IAmSurvivor/commit/260515f6a580700f6c972a53228df59e7389af36), [Visitor 조건 3202bce](https://github.com/yugd1211/IAmSurvivor/commit/3202bce53761469bbee0c32225ced7d22a50de6e)입니다.

[^mz]: 공개 브랜치는 main 하나이고 병합 커밋이 없습니다.

## 링크 검사와 이용 조건

- `node check-links.mjs`가 모든 링크의 HTTP 200과 줄 범위를 확인합니다. 작성자는 이 검사가 보지 않습니다. 마지막 결과는 [link-check.json](link-check.json)입니다.
- 이 안내서의 글은 [CC BY 4.0](LICENSE)입니다. 링크한 코드와 에셋의 권리는 각 원본 저장소를 따릅니다.
- 링크 응답 확인은 접근 확인입니다. 원본 Unity 프로젝트를 지금 빌드하거나 실행해 본 결과가 아닙니다.
