/************************************************
 * EDGE-CDL-01-00_Disclosures_CompanyAnnouncements.js
 * Created at 2026. 11. 23. 오후 1:04:44.
 *
 * @author chwec
 ************************************************/

/************************************************
 * 글로벌 변수, 상수변수
 ************************************************/

/** 메뉴 열(사이드 내비게이션) ID 와 해당 열에 보여줄 1뎁스 메뉴 ID */
var SITE_MENU_COLUMNS = [
	{ id: "snvCompanyList", menuId: "M01" },
	{ id: "snvDisclosures", menuId: "M02" },
	{ id: "snvProducts", menuId: "M03" }
];

/************************************************
 * 사용자 정의 함수
 ************************************************/

/**
 * 메뉴 열마다 해당 1뎁스 메뉴의 항목만 남기고 모두 펼친다. 접기는 막는다.
 */
function initSiteMenu() {
	SITE_MENU_COLUMNS.forEach(function(poColumn) {
		var vcNav = app.lookup(poColumn.id);
		vcNav.setFilter("TOP_MENU_ID == '" + poColumn.menuId + "'");
		vcNav.expandAllItems();
		vcNav.addEventListener("node-close", function(e) {
			e.preventDefault();
		});
	});
}

/************************************************
 * 이벤트 핸들러
 ************************************************/

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	initSiteMenu();
}

/*
 * 사이드 내비게이션에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 */
function onSnvMenuItemClick(/* cpr.events.CItemEvent */ e){
	var vsMenuId = e.item.value;

	// 다른 열의 선택은 해제한다
	SITE_MENU_COLUMNS.forEach(function(poColumn) {
		var vcNav = app.lookup(poColumn.id);
		if (vcNav != e.control) {
			vcNav.clearSelection();
		}
	});

	// 그룹 제목(PSE, PDEx 등 하위가 있는 2뎁스)은 링크가 아니다
	var voDataSet = app.lookup("dsMenu");
	var voRow = voDataSet.findFirstRow("MENU_ID == '" + vsMenuId + "'");
	var vbGroupTitle = voRow.getValue("UP_MENU_ID") != "" && voDataSet.findFirstRow("UP_MENU_ID == '" + vsMenuId + "'") != null;
	if (vbGroupTitle) {
		return;
	}

	// TODO: 화면 열기 연결 (GNB 와 동일하게 지금은 콘솔 로그만 출력)
	console.log("아이템 눌림", vsMenuId);
}

/*
 * 버튼(btnMarketCalendar)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnMarketCalendarClick(/* cpr.events.CMouseEvent */ e){
	// TODO: 화면 열기 연결
	console.log("아이템 눌림");
}
