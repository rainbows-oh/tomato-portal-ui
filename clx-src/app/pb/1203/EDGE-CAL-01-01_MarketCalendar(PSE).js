/************************************************
 * EDGE-CAL-01-01_MarketCalendar(PSE).js
 * Created at 2026. 11. 23. 오후 1:04:44.
 *
 * @author chwec
 ************************************************/

/*******************************************************************************
 * Local Variable Declarations within File
 *******************************************************************************/
var CAL_ID_PC = "shlCalendar"; // PC(태블릿 포함)용 달력 쉘
var CAL_ID_MO = "shlCalendarMo"; // 모바일용 달력 쉘
var MOBILE_SCREEN_NAME = "mobile"; // 모바일 스크린 이름
var DEFAULT_SCREEN_NAME = "default"; // PC 스크린 이름
var calendars = {}; // 쉘 id -> {el: 달력 div, fc: FullCalendar 인스턴스, mobile: 모바일용 여부}
var SELECTED_DATE = "2026-12-03"; // 선택된 날짜(YYYY-MM-DD). 날짜 칸을 누르면 바뀐다
var PC_ROW_HEIGHT = 118; // PC 날짜 칸 높이 (LESS .cal-fc-row, .cal-fc-day 의 118px 와 같이 수정)
var MOBILE_ROW_HEIGHT = 52; // 모바일 날짜 칸 높이 (LESS .cal-fc-mobile .cal-fc-day 의 52px 와 같이 수정)
var MOBILE_MAX_DOTS = 3; // 모바일에서 날짜마다 보이는 점 개수
var dotsByDate = {}; // "YYYY-MM-DD" -> 일정 코드 배열 (모바일 점 표시용)
var resizeBound = false; // 창 크기 변경 리스너를 한 번만 붙이기 위한 표시
var moLabelPop = null; // 떠 있는 Event Labels 팝업 {pop, parent, index, constraint, dim}. 닫혀 있으면 null
var SIDE_FIXED_HEIGHT = "744px"; // 오른쪽 일정 영역(grpSide)의 고정 높이 (PC 달력 높이와 같음). 태블릿/모바일에서 영역이 달력 아래로 내려와도 같은 높이를 쓴다
var SIDE_PC_WIDTH = "320px"; // PC에서 오른쪽 일정 영역(grpSide)의 열 너비 (clx 의 열 값과 같게). 태블릿/모바일은 1fr
var SIDE_TITLE_ROW_HEIGHT = "44px"; // 오른쪽 일정 영역(grpSide)의 제목 행 높이 (clx 의 첫 행과 같은 값)

/*******************************************************************************
 * Onload and Submission Call Area
 *******************************************************************************/

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 화면이 처음 열릴 때 현재 스크린에 맞는 쪽(PC / 모바일)만 보이게 한다.
 */
function onBodyInit(e) {
	applyScreen(app.targetScreen ? app.targetScreen.name : "");
	bindItemButtons();
}

/**
 * 오른쪽 목록(grpSideList)의 일정 항목 버튼(cal-item-btn)에 click 이벤트를 연결한다.
 */
function bindItemButtons() {
	/** @type cpr.controls.Container */
	var grpSideList = app.lookup("grpSideList");
	grpSideList.getChildren().forEach(function(card) {
		card.getChildren().forEach(function(ctrl) {
			if (ctrl.userAttr("code")) {
				ctrl.addEventListener("click", onCalItemBtnClick);
			}
		});
	});
}

/*
 * 일정 항목 버튼(cal-item-btn)에서 click 이벤트 발생 시 호출.
 */
function onCalItemBtnClick(e) {
	openDisclosureViewer();
}

/**
 * 공시 상세(Disclosure Viewer)를 연다. (오른쪽 목록 항목, 달력 일정 칩 공통)
 * 이 프로젝트에는 아직 열 화면이 없어 비워 둔다. 화면이 정해지면 여기서 연다.
 */
function openDisclosureViewer() {
}

/*
 * 루트 컨테이너에서 screen-change 이벤트 발생 시 호출.
 * 모바일 스크린이면 모바일 달력을, 아니면 PC 달력을 보여준다.
 */
function onBodyScreenChange(e) {
	applyScreen(e.screen.name);
}

/**
 * 스크린 이름에 맞게 PC용/모바일용 달력 쉘의 보임 여부를 바꾼다.
 * @param {String} psScreenName
 */
function applyScreen(psScreenName) {
	var vbMobile = (psScreenName === MOBILE_SCREEN_NAME);
	/** @type cpr.controls.UIControlShell */
	var shlCalendar = app.lookup(CAL_ID_PC);
	/** @type cpr.controls.UIControlShell */
	var shlCalendarMo = app.lookup(CAL_ID_MO);
	shlCalendar.visible = !vbMobile;
	shlCalendarMo.visible = vbMobile;

	// 반응형 모듈은 화면 전환 때 "보이는 컨트롤"만 배치한다. 쉘을 보이게 한 뒤 모듈에 다시 배치시킨다.
	// (모듈 내부 메서드 _onScreenChange 사용 — 모듈 수정 시 함께 점검)
	cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
		/** @type cpr.controls.Container */
		var grpLayout = app.lookup("grpLayout");
		var voRForm = grpLayout["_RForm"];
		if (voRForm && voRForm._onScreenChange) {
			voRForm._onScreenChange({screen: {name: psScreenName}});
		}
		applySideListHeight();
		applySideWidth(psScreenName);
		// 보이게 된 쪽 달력은 크기를 다시 맞춘다
		refreshCalendars();
	});
}

/**
 * 오른쪽 일정 영역(grpSide)의 높이를 모든 스크린에서 고정하고, 넘치는 내용은 목록(grpSideList) 안에서 스크롤되게 한다.
 * PC: grpLayout 의 행 높이(clx 744px)가 이미 고정이라 그대로 쓴다.
 * 태블릿/모바일: 반응형 모듈이 grpSide 를 달력 아래 행(자동 높이)으로 내리므로, 그 행을 SIDE_FIXED_HEIGHT 로 고정한다.
 */
function applySideListHeight() {
	/** @type cpr.controls.Container */
	var grpLayout = app.lookup("grpLayout");
	/** @type cpr.controls.Container */
	var grpSide = app.lookup("grpSide");
	/** @type cpr.controls.Container */
	var grpSideList = app.lookup("grpSideList");

	/** @type cpr.controls.layouts.FormLayout */
	var voLayout = grpLayout.getLayout();
	var voConstraint = grpLayout.getConstraint(grpSide);
	if (voConstraint && voConstraint.rowIndex > 0) { // 달력 아래로 내려온 경우 (태블릿/모바일)
		var vaRows = voLayout.getRowDivisions();
		vaRows[voConstraint.rowIndex].autoSizing = false;
		vaRows[voConstraint.rowIndex].lengthExpression = SIDE_FIXED_HEIGHT;
		voLayout.setRowDivisions(vaRows);
		grpLayout.redraw();
	}

	grpSideList.getLayout().scrollable = true;

	/** @type cpr.controls.layouts.FormLayout */
	var voSideLayout = grpSide.getLayout();
	voSideLayout.setRows([SIDE_TITLE_ROW_HEIGHT, "1fr"]);
	voSideLayout.setRowAutoSizing(1, false);
	grpSideList.redraw();
	grpSide.redraw();
}

/**
 * 오른쪽 일정 영역(grpSide) 안쪽 열의 너비를 스크린에 맞게 바꾼다.
 * PC: SIDE_PC_WIDTH(320px) / 태블릿, 모바일: 1fr (영역 너비를 가득 채움)
 * @param {String} psScreenName
 */
function applySideWidth(psScreenName) {
	/** @type cpr.controls.Container */
	var grpSide = app.lookup("grpSide");
	/** @type cpr.controls.Container */
	var grpSideList = app.lookup("grpSideList");

	/** @type cpr.controls.layouts.FormLayout */
	var voSideLayout = grpSide.getLayout();
	voSideLayout.setColumns([psScreenName === DEFAULT_SCREEN_NAME ? SIDE_PC_WIDTH : "1fr"]);
	grpSideList.redraw();
	grpSide.redraw();
}

/*
 * btnPrevMonth(이전 달) 버튼에서 click 이벤트 발생 시 호출.
 */
function onBtnPrevMonthClick(e) {
	moveMonth(-1);
}

/*
 * btnNextMonth(다음 달) 버튼에서 click 이벤트 발생 시 호출.
 */
function onBtnNextMonthClick(e) {
	moveMonth(1);
}

/*
 * btnEventLabels(Event Labels) 버튼에서 click 이벤트 발생 시 호출.
 * 라벨 필터 팝업(grpEvent)을 버튼 바로 아래(오른쪽 끝 맞춤, 간격 8)에 띄운다. 바깥을 누르면 닫힌다.
 */
function onBtnEventLabelsClick(e) {
	if (moLabelPop) {
		closeLabelPopup();
		return;
	}
	/** @type cpr.controls.Container */
	var grpEvent = app.lookup("grpEvent");
	var vcParent = grpEvent.getParent();
	var vcDim = new cpr.controls.Container();
	vcDim.setLayout(new cpr.controls.layouts.XYLayout());
	vcDim.addEventListener("click", closeLabelPopup);
	// 닫을 때 원래 칸으로 되돌리려고 위치를 기억한다
	moLabelPop = {
		pop: grpEvent,
		parent: vcParent,
		index: vcParent.getChildren().indexOf(grpEvent),
		constraint: vcParent.getConstraint(grpEvent),
		dim: vcDim
	};
	var voBtn = e.control.getActualRect();
	var voApp = app.getContainer().getActualRect();
	// 모바일은 버튼과 같은 폭이고, 2열이 좁아 라벨 이름이 두 줄이 되므로 높이가 더 크다
	var vbMobile = (app.targetScreen.name === MOBILE_SCREEN_NAME);
	var vnWidth = vbMobile ? voBtn.width : Math.min(560, voApp.width - 32);
	grpEvent.visible = true;
	app.floatControl(vcDim, {top: "0px", right: "0px", bottom: "0px", left: "0px"});
	app.floatControl(grpEvent, {
		top: (voBtn.top - voApp.top + voBtn.height + 8) + "px",
		// 모바일: 버튼과 왼쪽 끝·너비를 정확히 맞춘다 (임베디드로 열리면 앱 바깥 여백이 있어서 최소 16 같은 보정을 하면 어긋난다)
		// PC: 버튼 오른쪽 끝에 맞추되 화면 왼쪽 밖으로 나가지 않게 16 이상으로 한다
		left: (vbMobile ? voBtn.left - voApp.left : Math.max(16, voBtn.left - voApp.left + voBtn.width - vnWidth)) + "px",
		width: vnWidth + "px",
		// shortcut: 모바일 656은 이름이 최대 두 줄일 때만 맞다. 더 좁은 기기를 지원하면 높이를 내용에 맞춰 계산
		height: (vbMobile ? 656 : 530) + "px"
	});
}

/**
 * 라벨 필터 팝업을 닫는다: 팝업은 원래 칸으로 되돌려 숨기고, 바탕은 없앤다.
 */
function closeLabelPopup() {
	if (!moLabelPop) return;
	var voInfo = moLabelPop;
	moLabelPop = null;
	voInfo.pop.visible = false;
	voInfo.parent.insertChild(voInfo.index, voInfo.pop, voInfo.constraint);
	app.getContainer().removeChild(voInfo.dim, true);
}

/*
 * cbxAllLabels(Select All) 체크박스에서 value-change 이벤트 발생 시 호출.
 * 라벨을 모두 선택하거나 모두 해제한다.
 */
function onCbxAllLabelsValueChange(e) {
	/** @type cpr.controls.CheckBoxGroup */
	var cbgLabels = app.lookup("cbgLabels");
	var vbAll = e.control.checked;
	// 라벨 하나를 풀어서 체크가 풀린 경우(onCbgLabelsSelectionChange)는 선택을 그대로 둔다
	if (!vbAll && cbgLabels.values.length < cbgLabels.getItemCount()) return;
	cbgLabels.putValue(vbAll ? cbgLabels.getItems().map(function(item) {
		return item.value;
	}).join(",") : "");
	applyLabelFilter();
}

/*
 * cbgLabels(라벨 목록) 체크박스그룹에서 selection-change 이벤트 발생 시 호출.
 * 모두 선택됐는지에 맞춰 Select All을 바꾸고, 달력과 목록을 다시 거른다.
 */
function onCbgLabelsSelectionChange(e) {
	/** @type cpr.controls.CheckBoxGroup */
	var cbgLabels = e.control;
	/** @type cpr.controls.CheckBox */
	var cbxAllLabels = app.lookup("cbxAllLabels");
	cbxAllLabels.checked = (cbgLabels.values.length === cbgLabels.getItemCount());
	applyLabelFilter();
}

/**
 * 선택된 라벨(cbgLabels)의 일정만 달력(칩·모바일 점)과 오른쪽 목록에 보이게 한다.
 * 목록 묶음은 남은 항목이 없으면 숨긴다. (묶음 개수·"60 items" 글자는 고정 샘플이라 바꾸지 않는다)
 */
function applyLabelFilter() {
	var vaEvents = makeEventsFromDataset();
	for (var vsId in calendars) {
		var voCal = calendars[vsId];
		if (!voCal.fc) continue;
		voCal.fc.setOption("events", voCal.mobile ? [] : vaEvents);
		voCal.fc.setOption("dayCellTopContent", voCal.fc.getOption("dayCellTopContent")); // 모바일 점 다시 그리기
	}
	var vaCodes = app.lookup("cbgLabels").values;
	/** @type cpr.controls.Container */
	var grpSideList = app.lookup("grpSideList");
	grpSideList.getChildren().forEach(function(card) {
		var vbAny = false;
		card.getChildren().forEach(function(ctrl) {
			var vsCode = ctrl.userAttr("code");
			if (vsCode) {
				ctrl.visible = vaCodes.indexOf(vsCode) > -1;
				vbAny = vbAny || ctrl.visible;
			}
		});
		card.visible = vbAny;
	});
}

/*
 * 쉘에서 init 이벤트 발생 시 호출. (PC용/모바일용 쉘이 같이 쓴다)
 * 달력이 이미 만들어진 경우 다시 만들지 않는다.
 */
function onShlCalendarInit(e) {
	var voCal = calendars[e.control.id];
	if (voCal && voCal.el) {
		if (voCal.fc) voCal.fc.render();
		e.preventDefault();
	}
}

/*
 * 쉘에서 load 이벤트 발생 시 호출. (PC용/모바일용 쉘이 같이 쓴다)
 * FullCalendar(7.1.3)로 월 달력을 그린다. 이벤트 데이터는 데이터셋 dsEvent(예시)다.
 */
function onShlCalendarLoad(e) {
	var vsId = e.control.id;

	if (!calendars[vsId]) {
		calendars[vsId] = {el: null, fc: null, mobile: (vsId === CAL_ID_MO)};
	}
	var voCal = calendars[vsId];
	if (voCal.fc) return; // 이미 그려진 경우

	if (!voCal.el) {
		voCal.el = document.createElement("div");
		voCal.el.className = voCal.mobile ? "cal-fc" : "cal-fc cal-fc-pc"; // PC용 클래스
		e.content.appendChild(voCal.el);
	}

	// 스크립트는 읽는 순서가 보장되어야 하므로 ResourceLoader로 차례로 읽은 뒤 그린다
	loadScriptOnce("./thirdparty/fullcalendar/all/global.js").then(function() {
		return loadScriptOnce("./thirdparty/fullcalendar/themes/monarch/global.js");
	}).then(function() {
		buildCalendar(voCal);
	});
}

/**
 * FullCalendar 인스턴스를 만들어 그린다. (스크립트 로드 완료 후 호출)
 * @param {Object} poCal calendars[쉘 id]
 */
function buildCalendar(poCal) {
	if (poCal.fc) return;
	var vaEvents = makeEventsFromDataset(); // dotsByDate(모바일 점)도 여기서 채워진다

	poCal.fc = new FullCalendar.Calendar(poCal.el, {
		initialView: "dayGridMonth",
		initialDate: "2026-12-01",
		now: "2026-12-03", // "오늘"을 고정 표시하기 위한 샘플 값
		headerToolbar: false, // 월 이동 버튼/제목은 화면의 btnGrp 그룹(btnPrevMonth, optMonthTitle, btnNextMonth)이 맡는다
		viewClass: poCal.mobile ? "cal-fc-view cal-fc-mobile" : "cal-fc-view", // 모바일이면 cal-fc-mobile 추가
		// 높이는 auto: PC는 칸 118px, 모바일은 칸 52px로 고정(칸 높이는 LESS)
		height: "auto",
		dayRowClass: poCal.mobile ? "" : "cal-fc-row", // PC: 줄 높이를 118px로 고정하는 클래스(LESS)
		aspectRatio: calcAspectRatio(poCal),
		fixedWeekCount: true,
		showNonCurrentDates: false,
		dayMaxEvents: 3, // 칩은 칸마다 3개, 4개 이상이면 칩 3개 + "+N more"(칸 맨 아래)
		eventOrder: "seq", // 입력 순서대로 표시 (기본은 제목순)
		dayHeaderFormat: {weekday: "short"},
		events: poCal.mobile ? [] : vaEvents, // 모바일은 칩 없이 점만 쓴다

		// 요일 헤더
		dayHeaderClass: "cal-fc-head",
		dayHeaderInnerClass: "cal-fc-head-inner",

		// 날짜 칸
		dayCellClass: function(info) {
			return "cal-fc-day" + (toYmd(info.date) === SELECTED_DATE ? " cal-fc-selected" : "") + (info.isToday ? " cal-fc-today" : "");
		},
		dateClick: function(info) {
			selectDate(info.dateStr);
		},
		dayCellTopClass: "cal-fc-top",
		dayCellTopInnerClass: "cal-fc-top-inner",
		dayCellInnerClass: "cal-fc-day-inner",
		dayCellBottomClass: "cal-fc-bottom",
		dayCellTopContent: function(info) {
			return renderDayTop(info, poCal.mobile);
		},

		// 이벤트 칩 (코드 배지 + 회사명)
		eventClick: function(info) {
			openDisclosureViewer();
		},
		eventClass: "cal-fc-event",
		eventInnerClass: "cal-fc-event-inner",
		eventContent: function(info) {
			var p = info.event.extendedProps;
			return {
				html: "<span class=\"cal-code cal-code-" + p.code + "\">" + p.code + "</span>" +
					"<span class=\"cal-chip-name\">" + info.event.title + "</span>"
			};
		},

		// +N more
		moreLinkClass: "cal-more",
		moreLinkInnerClass: "cal-more-inner",
		// +N more 클릭 시 아무 동작도 하지 않는다.
		// (7.1.3은 함수가 거짓 값을 반환하면 팝오버를 열고, 문자열이면 보기 전환을 하므로 true를 반환해 둘 다 막는다)
		moreLinkClick: function() {
			return true;
		},
		moreLinkContent: function(info) {
			return "+" + info.num + " more";
		}
	});

	poCal.fc.render();
	updateMonthTitle();
	markSideCard();

	// 창 크기가 바뀌면 행 높이를 유지하도록 aspectRatio를 다시 계산 (리스너는 한 번만)
	if (!resizeBound) {
		resizeBound = true;
		window.addEventListener("resize", function() {
			refreshCalendars();
		});
	}
}

/**
 * 만들어진 모든 달력(PC용/모바일용)의 월을 같이 옮기고 월 제목을 갱신한다.
 * @param {Number} pnStep -1: 이전 달, 1: 다음 달
 */
function moveMonth(pnStep) {
	for (var vsId in calendars) {
		var voCal = calendars[vsId];
		if (voCal.fc) voCal.fc[pnStep < 0 ? "prev" : "next"]();
	}
	updateMonthTitle();
}

/**
 * 달력이 보여주는 월 이름(예: August)을 optMonthTitle 아웃풋에 넣는다.
 */
function updateMonthTitle() {
	for (var vsId in calendars) {
		var voCal = calendars[vsId];
		if (voCal.fc) {
			/** @type cpr.controls.Output */
			var optMonthTitle = app.lookup("optMonthTitle");
			optMonthTitle.value = voCal.fc.getDate().toLocaleString("en-US", {month: "long"});
			return;
		}
	}
}

/**
 * 만들어진 달력 중 보이는 것(폭이 있는 것)만 크기를 다시 맞춘다.
 */
function refreshCalendars() {
	for (var vsId in calendars) {
		var voCal = calendars[vsId];
		if (voCal.fc && voCal.el && voCal.el.clientWidth > 0) {
			voCal.fc.setOption("aspectRatio", calcAspectRatio(voCal));
		}
	}
}

/**
 * 날짜를 선택한다: 날짜 칸 배경(dayCellClass의 cal-fc-selected)과 오른쪽 목록 강조를 바꾼다.
 * @param {String} psYmd YYYY-MM-DD
 */
function selectDate(psYmd) {
	SELECTED_DATE = psYmd;
	for (var vsId in calendars) {
		var voCal = calendars[vsId];
		// 같은 함수를 다시 넣으면 FullCalendar가 날짜 칸 클래스를 다시 계산한다
		if (voCal.fc) voCal.fc.setOption("dayCellClass", voCal.fc.getOption("dayCellClass"));
	}
	markSideCard();
}

/**
 * 오른쪽 목록에서 선택된 날짜의 묶음(사용자 속성 date)을 강조하고 목록 맨 위로 스크롤한다. 묶음이 없으면 강조만 지운다.
 */
function markSideCard() {
	/** @type cpr.controls.Container */
	var grpSideList = app.lookup("grpSideList");
	var vcTarget = null;
	grpSideList.getChildren().forEach(function(card) {
		if (card.visible && card.userAttr("date") === SELECTED_DATE) { // 라벨 필터로 숨긴 묶음은 제외
			card.style.addClass("cal-active");
			vcTarget = vcTarget || card;
		} else {
			card.style.removeClass("cal-active");
		}
	});
	if (vcTarget) {
		// 12 = 목록 위 여백 (grpSideList 의 topmargin)
		grpSideList.scrollTo(0, grpSideList.getViewPortRect().top + vcTarget.getActualRect().top - grpSideList.getActualRect().top - 12);
	}
}

/**
 * 날짜 칸 위쪽 내용. 숫자 + (모바일일 때) 그날 일정 점.
 * @param {Object} info
 * @param {Boolean} pbMobile
 * @return {String|Object}
 */
function renderDayTop(info, pbMobile) {
	if (info.isOther) return "";
	var vsYmd = toYmd(info.date);
	var vsHtml = "<span class=\"cal-num" + (info.isToday ? " cal-today" : "") + "\">" + info.dayNumberText + "</span>";
	if (pbMobile) {
		// 점이 없는 날도 점 칸(8px)은 항상 둬서 숫자 위치가 같게 한다
		vsHtml += "<span class=\"cal-dots\">";
		var vaDots = dotsByDate[vsYmd] || [];
		for (var i = 0; i < vaDots.length && i < MOBILE_MAX_DOTS; i++) {
			vsHtml += "<span class=\"cal-dot cal-code-" + vaDots[i] + "\"></span>";
		}
		vsHtml += "</span>";
	}
	return {html: vsHtml};
}

/**
 * Date를 "YYYY-MM-DD" 문자열로 바꾼다.
 * @param {Date} pdDate
 * @return {String}
 */
function toYmd(pdDate) {
	var vsMonth = ("0" + (pdDate.getMonth() + 1)).slice(-2);
	var vsDay = ("0" + pdDate.getDate()).slice(-2);
	return pdDate.getFullYear() + "-" + vsMonth + "-" + vsDay;
}

/**
 * 줄 높이가 고정값(PC 118px, 모바일 52px)이 되는 aspectRatio (달력 높이 = 폭 / aspectRatio).
 * @param {Object} poCal calendars[쉘 id]
 * @return {Number}
 */
function calcAspectRatio(poCal) {
	return ((poCal.el && poCal.el.clientWidth) || 1000) / (6 * (poCal.mobile ? MOBILE_ROW_HEIGHT : PC_ROW_HEIGHT));
}

/*******************************************************************************
 * User Defined Function Area
 *******************************************************************************/

/**
 * ResourceLoader로 스크립트 하나를 읽는다.
 * @param {String} psUrl
 * @return {Promise}
 */
function loadScriptOnce(psUrl) {
	var loader = new cpr.core.ResourceLoader();
	loader.addScript(psUrl);
	return loader.load();
}

/**
 * 데이터셋(dsEvent)의 행을 FullCalendar 이벤트 배열로 바꾼다.
 * 컬럼: eventId, eventDate(YYYY-MM-DD), eventCode(색은 LESS의 코드별 규칙), companyName
 * @return {Array}
 */
function makeEventsFromDataset() {
	/** @type cpr.data.DataSet */
	var dsEvent = app.lookup("dsEvent");
	var vaCodes = app.lookup("cbgLabels").values; // Event Labels 팝업에서 선택된 라벨만
	var list = [];
	dotsByDate = {};
	for (var i = 0; i < dsEvent.getRowCount(); i++) {
		if (vaCodes.indexOf(dsEvent.getValue(i, "eventCode")) < 0) continue;
		var vsDate = dsEvent.getValue(i, "eventDate");
		if (!dotsByDate[vsDate]) dotsByDate[vsDate] = [];
		dotsByDate[vsDate].push(dsEvent.getValue(i, "eventCode"));
		list.push({
			id: dsEvent.getValue(i, "eventId"),
			title: dsEvent.getValue(i, "companyName"),
			start: dsEvent.getValue(i, "eventDate"),
			allDay: true,
			extendedProps: {code: dsEvent.getValue(i, "eventCode"), seq: i}
		});
	}
	return list;
}
