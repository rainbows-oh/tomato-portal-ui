/************************************************
 * main.js
 * Created at 2026. 11. 10. 오후 4:56:39.
 *
 * @author chwec
 ************************************************/

/** 이 폭(px) 이하이면 모바일 검색 버튼 표시 (스크린 구분과 무관하게 화면 폭 기준) */
var SEARCH_MOBILE_MAX_WIDTH = 767;
/** 화면 폭이 SEARCH_MOBILE_MAX_WIDTH 이하일 때만 보이는 버튼 ID (초과 시 숨김) */
var MOBILE_ONLY_BUTTON_IDS = ["btnMSearch", "btnMAdvSearch", "btnMNotification"];
/** 모바일 검색 버튼이 보일 때(폭 767px 이하) 숨기는 컨트롤 ID (초과 시 보임) */
var MOBILE_HIDE_IDS = ["iptSearch", "btnAdvSearch"];
/** 태블릿부터(PC가 아닐 때) 보이는 컨트롤 ID (PC에서는 숨김) */
var NOT_PC_SHOW_IDS = ["btnMMenu"];
/** 태블릿부터(PC가 아닐 때) 숨기는 컨트롤 ID (PC에서는 보임) */
var NOT_PC_HIDE_IDS = ["udcComGnb1"];
/** 모바일 검색 버튼(btnMSearch) / 버튼을 누르면 헤더 아래에 펼쳐지는 검색창 영역 ID / 그 안의 서치인풋 ID */
var MSEARCH_BUTTON_ID = "btnMSearch";
var MSEARCH_PANEL_ID = "grpMSearch";
var MSEARCH_INPUT_ID = "iptMSearch";
/** 검색창이 열려 있을 때 모바일 검색 버튼에 붙이는 클래스 (아이콘이 X 로 바뀜 — main.part.less) / 버튼 접근성 라벨 */
var MSEARCH_OPENED_CLASS = "opened";
var MSEARCH_LABEL_OPEN = "Open search";
var MSEARCH_LABEL_CLOSE = "Close search";
/** 모바일 알림 패널(grpMobileNotification) ID / 오른쪽에 떠 있을 때의 폭 */
var MOBILE_NOTI_ID = "grpMobileNotification";
var MOBILE_NOTI_WIDTH = "300px";

/**
 * 화면 폭이 이 값 이하이면 1320px 고정 폭 영역(grpHeader, grpFooter, grpBannerWrap)을 가변 폭(100%)으로 전환
 * (header-wrap 의 좌우 padding 이 그대로 여백이 된다. 1400 = 1320 + 40 × 2)
 */
var FLUID_BREAKPOINT = 1400;
/** 폭을 가변으로 전환할 영역 ID */
var FLUID_WIDTH_IDS = ["grpHeader", "grpFooter", "grpBannerWrap"];
/** resize 핸들러 (dispose 시 해제용) */
var mfnFluidResize = null;

/** 모바일 메뉴 패널(grpMobileSideMenu) ID / 좌측에 떠 있을 때의 폭 */
var MOBILE_MENU_ID = "grpMobileSideMenu";
var MOBILE_MENU_WIDTH = "300px";
/** 고급 검색 패널(grpMobileAdvSearch) ID */
var ADV_SEARCH_ID = "grpMobileAdvSearch";
/** btnAdvSearch 로 열 때 패널의 상단 위치 (헤더 높이) */
var ADV_SEARCH_TOP = "64px";
/** 떠 있는 패널 정보 {id, panel, parent, index, constraint, dim} (닫을 때 원래 위치로 복원). 없으면 null — 한 번에 하나만 열림 */
var moFloatPanel = null;

/** 모바일 스크린에서 화면 하단에 고정되는 앱 내비게이션 푸터 ID / 높이 / 버튼 정의 (class, 글자) */
var MOBILE_FOOTER_ID = "grpMobileFooter";
var MOBILE_FOOTER_HEIGHT = 80;
var MOBILE_FOOTER_ITEMS = [
	{ cls: "btn-home", text: "Home" },
	{ cls: "btn-comp", text: "Companies" },
	{ cls: "btn-disclo", text: "Disclosures" },
	{ cls: "btn-prod", text: "Products" },
	{ cls: "btn-cal", text: "Calendar" }
];
/** 모바일 푸터 컨테이너 (없으면 null) */
var moMobileFooter = null;

/** 개인정보 동의 배너의 문구(HTML 스니펫) ID / 모바일 스크린에서 대신 보여줄 짧은 문구 */
var BANNER_TEXT_ID = "htmBannerText";
var BANNER_MOBILE_TEXT = "This site uses your personal data per our <a href=\"https://www.pse.com.ph\" target=\"_blank\">Privacy Policy</a>.";
/** 화면 하단에 띄우는 개인정보 동의 배너 ID */
var BANNER_ID = "grpPrivacyConsentBanner";

/** 화면 우측 하단에 띄우는 챗봇 영역 ID / 너비 (높이는 지정하지 않는다: clx 의 자동 높이로 내용에 맞춰짐) */
var CHATBOT_ID = "grpChatBot";
var CHATBOT_WIDTH = "200px";
/** PC/태블릿: 우측에서 떨어진 거리(px) / 모바일: 우측에서 떨어진 거리(px) */
var CHATBOT_RIGHT = 20;
var CHATBOT_M_RIGHT = 16;
/** 챗봇 아래에 있는 떠 있는 영역(모바일 푸터, 개인정보 동의 배너)의 위쪽 끝, 없으면 화면 최하단에서 떨어진 거리(px) */
var CHATBOT_GAP = 20;
/** 마지막으로 적용한 챗봇 위치 키 (같은 위치면 다시 띄우지 않기 위함) */
var msChatBotKey = "";
/** 챗봇 툴팁 영역 ID / 챗봇 열기 버튼 ID */
var CHAT_TOOLTIP_ID = "grpTooltip";
var CHAT_OPEN_ID = "btnOpenChat";
/** 챗봇 툴팁 닫기 버튼 ID */
var CHAT_TOOLTIP_CLOSE_ID = "btnTooltipClose";
/**
 * 툴팁 닫기 버튼으로 닫았는지
 *  - PC/태블릿 : btnOpenChat 에 다시 마우스를 올리거나, 포커스가 버튼을 떠났다가 다시 오면 다시 보임
 *  - 모바일     : 화면을 새로 열기 전까지 다시 보이지 않음
 */
var mbChatTooltipClosed = false;
/** 마우스·포커스가 벗어난 뒤 툴팁을 숨기기까지 기다리는 시간(ms). 버튼과 툴팁 사이 빈 간격을 지나는 동안 사라지지 않도록 */
var CHAT_TOOLTIP_HIDE_DELAY = 300;
/** 챗봇 영역에 마우스가 올라가 있는지 / 챗봇 안 버튼에 키보드 포커스가 있는지 */
var mbChatHover = false;
var mbChatFocus = false;
/** 툴팁 숨김 대기 타이머 */
var mnChatTooltipTimer = null;

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	applyMobileOnlyButtons(app.targetScreen.name);
	applyMobileFooter(app.targetScreen.name);
	applyBannerText(app.targetScreen.name);
	floatBanner();
	floatChatBot(app.targetScreen.name);
	initChatTooltip();

	// 화면 폭에 따라 고정 폭(1320px) 영역을 가변으로 전환
	applyFluidWidth();
	var vnTimer = null;
	mfnFluidResize = function() {
		clearTimeout(vnTimer);
		vnTimer = setTimeout(function() {
			applyFluidWidth();
			applyMobileOnlyButtons(app.targetScreen.name);
			// 폭이 바뀌면 배너 문구 줄바꿈으로 높이가 달라질 수 있다
			applyChatBotPosition(app.targetScreen.name);
		}, 100);
	};
	window.addEventListener("resize", mfnFluidResize);
	app.getContainer().addEventListenerOnce("dispose", function() {
		window.removeEventListener("resize", mfnFluidResize);
		clearTimeout(vnTimer);
	});
}

/*
 * 루트 컨테이너에서 screen-change 이벤트 발생 시 호출.
 * 스크린 크기 변경 시 전파되는 이벤트.
 */
function onBodyScreenChange(/* cpr.events.CScreenChangeEvent */ e){
	applyMobileOnlyButtons(e.screen.name);
	applyMobileFooter(e.screen.name);
	applyBannerText(e.screen.name);
	scheduleChatBotPosition(e.screen.name);
	applyChatTooltip(e.screen.name);

	// PC 로 돌아오면 떠 있는 모바일 메뉴를 닫는다 (PC 에서는 GNB 사용)
	if (moFloatPanel && moFloatPanel.id == MOBILE_MENU_ID && AppProperties.SCREEN_DEFAULT_NM.indexOf(e.screen.name) != -1) {
		closeFloatPanel();
	}
	// 고급 검색은 스크린에 따라 띄우는 모양이 다르므로(PC/태블릿: 상단 전체 폭, 모바일: 전체 화면) 닫는다
	if (moFloatPanel && moFloatPanel.id == ADV_SEARCH_ID) {
		closeFloatPanel();
	}
	
	// 반응형 모듈이 레이아웃을 바꾼 뒤에 적용
	cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(applyFluidWidth);
}

/**
 * 스크린에 따라 컨트롤의 표시 여부를 정한다.
 *  - MOBILE_ONLY_BUTTON_IDS : 화면 폭 767px 이하에서만 표시
 *  - MOBILE_HIDE_IDS        : 화면 폭 767px 이하에서 숨김 (모바일 검색 버튼과 반대로 동작)
 *  - NOT_PC_SHOW_IDS        : 태블릿부터(PC가 아닐 때) 표시
 *  - NOT_PC_HIDE_IDS        : 태블릿부터(PC가 아닐 때) 숨김
 * @param {String} psScreenName 스크린 명
 */
function applyMobileOnlyButtons(psScreenName) {
	var vbMobile = window.innerWidth <= SEARCH_MOBILE_MAX_WIDTH;
	var vbNotPc = AppProperties.SCREEN_DEFAULT_NM.indexOf(psScreenName) == -1;
	
	setVisibleByIds(MOBILE_ONLY_BUTTON_IDS, vbMobile);
	setVisibleByIds(MOBILE_HIDE_IDS, !vbMobile);
	setVisibleByIds(NOT_PC_SHOW_IDS, vbNotPc);
	setVisibleByIds(NOT_PC_HIDE_IDS, !vbNotPc);

	// 모바일 검색 버튼이 사라지는 폭(768px 이상)이 되면 펼쳐진 검색창도 닫는다
	if (!vbMobile) {
		setMobileSearchOpen(false);
		// 알림 버튼(btnMNotification)도 사라지므로 열려 있던 알림 패널을 닫는다
		if (moFloatPanel && moFloatPanel.id == MOBILE_NOTI_ID) {
			closeFloatPanel();
		}
	}
}

/**
 * 모바일 스크린이면 화면 하단에 앱 내비게이션 푸터(Home / Companies / Disclosures / Products / Calendar)를 만듦
 * 푸터는 화면 하단에 고정, 페이지 스크롤은 푸터 위까지만 생기도록 html 에 has-mobile-footer 클래스를 붙임.
 * @param {String} psScreenName 스크린 명
 */
function applyMobileFooter(psScreenName) {
	var vbMobile = AppProperties.SCREEN_MOBILE_NM.indexOf(psScreenName) != -1;
	var vcRoot = app.getContainer();
	
	if (vbMobile && !moMobileFooter) {
		var vcFooter = new cpr.controls.Container(MOBILE_FOOTER_ID);
		var vcLayout = new cpr.controls.layouts.FormLayout();
		vcLayout.scrollable = false;
		vcLayout.horizontalSpacing = "0px";
		vcLayout.verticalSpacing = "0px";
		vcLayout.topMargin = "0px";
		vcLayout.rightMargin = "0px";
		vcLayout.bottomMargin = "0px";
		vcLayout.leftMargin = "0px";
		vcLayout.setColumns(MOBILE_FOOTER_ITEMS.map(function() {
			return "1fr";	// 버튼 5개 균등 분배
		}));
		vcLayout.setRows(["1fr"]);
		vcFooter.setLayout(vcLayout);
		vcFooter.style.addClass("mobile-footer");
		
		MOBILE_FOOTER_ITEMS.forEach(function(voItem, idx) {
			var vcBtn = new cpr.controls.Button();
			vcBtn.value = voItem.text;
			vcBtn.icon = "0";
			vcBtn.iconAlign = "top";
			vcBtn.style.addClass(voItem.cls);
			vcFooter.addChild(vcBtn, {
				colIndex: idx,
				rowIndex: 0
			});
		});
		
		vcRoot.floatControl(vcFooter, {
			left: "0px",
			right: "0px",
			bottom: "0px",
			height: MOBILE_FOOTER_HEIGHT + "px"
		});
		moMobileFooter = vcFooter;
		
		// 페이지 스크롤이 푸터 위까지만 생기도록 html 에 클래스를 붙임 (main.part.less 의 html.has-mobile-footer)
		document.documentElement.classList.add("has-mobile-footer");
	} else if (!vbMobile && moMobileFooter) {
		vcRoot.removeChild(moMobileFooter, true);
		moMobileFooter = null;
		document.documentElement.classList.remove("has-mobile-footer");
	}
}

/**
 * 개인정보 동의 배너를 화면 하단에 띄워 스크롤과 관계없이 보이게 한다. (높이는 내용에 따라 자동)
 * 모바일 푸터가 있을 때 그 위에 놓는 위치는 main.part.less 의 html.has-mobile-footer 에서 지정
 */
function floatBanner() {
	var vcBanner = app.lookup(BANNER_ID);
	if (!vcBanner || vcBanner.isFloated()) return;

	app.floatControl(vcBanner, {
		left: "0px",
		right: "0px",
		bottom: "0px"
	});
}

/*
 * 개인정보 동의 배너의 Accept 버튼(btnBannerAccept)에서 click 이벤트 발생 시 호출.
 * 떠 있는 배너를 숨긴다. (선택을 저장하지 않으므로 화면을 새로 열면 다시 나타남)
 */
function onBtnBannerAcceptClick(/* cpr.events.CMouseEvent */ e){
	var vcBanner = app.lookup(BANNER_ID);
	if (vcBanner) {
		vcBanner.visible = false;
	}
	// 배너가 없어지면 그 높이만큼 챗봇이 내려온다
	applyChatBotPosition(app.targetScreen.name);
}

/**
 * 떠 있는 컨트롤이 화면 하단을 차지하는 높이(px)를 구한다. (없거나 숨김이면 0)
 * @param {cpr.controls.UIControl} pcCtrl 대상 컨트롤
 * @return {Number}
 */
function getFloatedHeight(pcCtrl) {
	if (!pcCtrl || !pcCtrl.visible || !pcCtrl.isFloated()) return 0;
	var voRect = pcCtrl.getActualRect();
	return voRect ? Math.round(voRect.height) : 0;
}

/**
 * 스크린과 배너·모바일 푸터 상태에 맞는 챗봇 위치(XY 제약)를 구한다.
 * 화면 최하단에서 CHATBOT_GAP 만큼 떨어진 곳이 기준이고, 최하단에 떠 있는 영역(모바일 푸터, 개인정보 동의 배너)이 있으면
 * 그 영역들의 높이만큼 위로 올라간다. (영역이 없어지면 그 높이만큼 내려간다)
 * @param {String} psScreenName 스크린 명
 * @return {Object}
 */
function getChatBotConstraint(psScreenName) {
	var vbMobile = AppProperties.SCREEN_MOBILE_NM.indexOf(psScreenName) != -1;
	var vnRight = vbMobile ? CHATBOT_M_RIGHT : CHATBOT_RIGHT;
	var vnBottom = CHATBOT_GAP
		+ getFloatedHeight(moMobileFooter)
		+ getFloatedHeight(app.lookup(BANNER_ID));
	return {
		right: vnRight + "px",
		bottom: vnBottom + "px",
		width: CHATBOT_WIDTH
	};
}
/**
 * 챗봇 영역을 화면 우측 하단에 띄워 스크롤과 관계없이 보이게 한다.
 * @param {String} psScreenName 스크린 명
 */
function floatChatBot(psScreenName) {
	var vcChat = app.lookup(CHATBOT_ID);
	if (!vcChat || vcChat.isFloated()) return;

	vcChat.visible = true;
	var voConstraint = getChatBotConstraint(psScreenName);
	msChatBotKey = voConstraint.right + "/" + voConstraint.bottom;
	app.floatControl(vcChat, voConstraint);
	// 배너 등이 아직 그려지기 전이면 높이를 몰랐으므로, 그려진 뒤 다시 맞춘다
	scheduleChatBotPosition(psScreenName);
}

/**
 * 떠 있는 챗봇의 위치를 현재 스크린·배너·모바일 푸터 상태에 맞게 다시 맞춘다. (아직 안 떠 있거나 위치가 같으면 아무것도 하지 않음)
 * @param {String} psScreenName 스크린 명
 */
function applyChatBotPosition(psScreenName) {
	var vcChat = app.lookup(CHATBOT_ID);
	if (!vcChat || !vcChat.isFloated()) return;

	var voConstraint = getChatBotConstraint(psScreenName);
	var vsKey = voConstraint.right + "/" + voConstraint.bottom;
	if (vsKey == msChatBotKey) return;
	msChatBotKey = vsKey;

	// 떠 있는 컨트롤은 updateConstraint 로 위치가 바뀌지 않으므로, 꺼냈다가(삭제하지 않음) 새 위치로 다시 띄운다
	// (루트 컨테이너로 다시 띄우면 position:absolute 가 되어 화면을 따라다니지 않으므로, 현재 부모에서 꺼내고 app.floatControl 로 띄운다)
	var vcParent = vcChat.getParent();
	if (vcParent) {
		vcParent.removeChild(vcChat, false);
	}
	app.floatControl(vcChat, voConstraint);
}

/**
 * 레이아웃이 다 그려진 뒤(배너 높이가 확정된 뒤)에 챗봇 위치를 맞춘다.
 * @param {String} psScreenName 스크린 명
 */
function scheduleChatBotPosition(psScreenName) {
	cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
		applyChatBotPosition(psScreenName);
	});
	setTimeout(function() {
		applyChatBotPosition(psScreenName);
	}, 300);
}

/************************************************
 * 챗봇 툴팁 (grpTooltip)
 *  - PC/태블릿 : 챗봇 열기 버튼(btnOpenChat)에 마우스를 올리거나 키보드 포커스가 가면 보이고, 벗어나면 숨김
 *  - 모바일     : 호버가 없으므로 처음부터 보임
 ************************************************/

/**
 * 챗봇 툴팁의 표시 상태를 이벤트로 연결한다. (onBodyLoad 에서 한 번 호출)
 * (btnOpenChat 의 focus 는 clx 에 연결되어 있음)
 */
function initChatTooltip() {
	var vcChat = app.lookup(CHATBOT_ID);
	var vcTooltip = app.lookup(CHAT_TOOLTIP_ID);
	var vcOpen = app.lookup(CHAT_OPEN_ID);
	if (!vcChat || !vcTooltip || !vcOpen) return;

	vcOpen.addEventListener("mouseenter", function() {
		// 닫은 뒤라도 버튼에 다시 마우스를 올리면 다시 보인다
		resetChatTooltipClosed();
		setChatTooltipState("hover", true);
	});
	vcOpen.addEventListener("blur", function() {
		// 닫은 뒤 포커스가 버튼을 떠나면, 다음에 포커스가 올 때 다시 보인다
		resetChatTooltipClosed();
		setChatTooltipState("focus", false);
	});
	// 툴팁 안(닫기 버튼 등)으로 마우스·포커스가 옮겨가도 유지
	vcTooltip.addEventListener("mouseenter", function() {
		setChatTooltipState("hover", true);
	});
	vcTooltip.getChildren().forEach(function(vcChild) {
		if (vcChild instanceof cpr.controls.Button) {
			vcChild.addEventListener("focus", function() {
				setChatTooltipState("focus", true);
			});
			vcChild.addEventListener("blur", function() {
				setChatTooltipState("focus", false);
			});
		}
	});
	// 챗봇 영역(버튼 + 툴팁)을 완전히 벗어나면 숨김
	vcChat.addEventListener("mouseleave", function() {
		setChatTooltipState("hover", false);
	});
	// 닫기 버튼을 누르면 툴팁을 닫는다
	var vcClose = app.lookup(CHAT_TOOLTIP_CLOSE_ID);
	if (vcClose) {
		vcClose.addEventListener("click", closeChatTooltip);
	}

	applyChatTooltip(app.targetScreen.name);
}

/*
 * 챗봇 열기 버튼(btnOpenChat)에서 focus 이벤트 발생 시 호출.
 * 키보드로 포커스가 오면 툴팁을 보인다.
 */
function onBtnOpenChatFocus(e) {
	setChatTooltipState("focus", true);
}

/**
 * 호버/포커스 상태를 바꾸고 툴팁 표시를 갱신한다.
 * 보일 때는 바로, 숨길 때는 CHAT_TOOLTIP_HIDE_DELAY 뒤에 숨긴다. (버튼 → 툴팁 사이 빈 간격을 지나는 동안 사라지지 않도록)
 * @param {String} psKind "hover" | "focus"
 * @param {Boolean} pbOn 상태
 */
function setChatTooltipState(psKind, pbOn) {
	if (psKind == "hover") {
		mbChatHover = pbOn;
	} else {
		mbChatFocus = pbOn;
	}

	clearTimeout(mnChatTooltipTimer);
	if (pbOn) {
		applyChatTooltip(app.targetScreen.name);
	} else {
		mnChatTooltipTimer = setTimeout(function() {
			applyChatTooltip(app.targetScreen.name);
		}, CHAT_TOOLTIP_HIDE_DELAY);
	}
}

/**
 * 툴팁을 닫는다. (닫기 버튼 btnTooltipClose 클릭)
 * 닫기 버튼이 사라지면 키보드 포커스가 갈 곳이 없어지므로 챗봇 열기 버튼으로 포커스를 옮긴다.
 */
function closeChatTooltip() {
	mbChatTooltipClosed = true;
	clearTimeout(mnChatTooltipTimer);
	applyChatTooltip(app.targetScreen.name);

	var vcOpen = app.lookup(CHAT_OPEN_ID);
	if (vcOpen) {
		vcOpen.focus();
	}
}

/**
 * 닫기 버튼으로 닫은 상태를 풀어, 다음 호버/포커스 때 툴팁이 다시 보이게 한다.
 * 모바일은 호버가 없고 툴팁이 항상 보이는 방식이므로, 닫은 상태를 유지한다.
 */
function resetChatTooltipClosed() {
	if (AppProperties.SCREEN_MOBILE_NM.indexOf(app.targetScreen.name) != -1) return;
	mbChatTooltipClosed = false;
}

/**
 * 스크린과 호버/포커스 상태에 맞게 툴팁을 보이거나 숨긴다. (모바일은 항상 보임)
 * 툴팁이 보이고 숨겨지면 챗봇 높이가 바뀌지만, 바닥 기준으로 떠 있으므로 위로만 늘고 줄어든다.
 * @param {String} psScreenName 스크린 명
 */
function applyChatTooltip(psScreenName) {
	var vcTooltip = app.lookup(CHAT_TOOLTIP_ID);
	if (!vcTooltip) return;

	var vbMobile = AppProperties.SCREEN_MOBILE_NM.indexOf(psScreenName) != -1;
	var vbVisible = !mbChatTooltipClosed && (vbMobile || mbChatHover || mbChatFocus);
	if (vcTooltip.visible !== vbVisible) {
		vcTooltip.visible = vbVisible;
	}
}
/**
 * 모바일 스크린이면 배너 문구를 짧은 문구로 바꾸고, 그 외에는 원래 문구로 되돌린다.
 * (원래 문구는 clx 의 값을 그대로 쓰며, 최초 호출 시 userData 에 보관)
 * @param {String} psScreenName 스크린 명
 */
function applyBannerText(psScreenName) {
	var vcText = app.lookup(BANNER_TEXT_ID);
	if (!vcText) return;

	var vsOrigin = vcText.userData("banner.originText");
	if (ValueUtil.isNull(vsOrigin)) {
		vsOrigin = vcText.value;
		vcText.userData("banner.originText", vsOrigin);
	}

	var vbMobile = AppProperties.SCREEN_MOBILE_NM.indexOf(psScreenName) != -1;
	var vsTarget = vbMobile ? BANNER_MOBILE_TEXT : vsOrigin;
	if (vcText.value !== vsTarget) {
		vcText.value = vsTarget;
	}
}

/**
 * ID 목록의 컨트롤 표시 여부를 한꺼번에 바꾼다.
 * @param {String[]} paIds 컨트롤 ID 배열
 * @param {Boolean} pbVisible 표시 여부
 */
function setVisibleByIds(paIds, pbVisible) {
	paIds.forEach(function(psId) {
		var vcCtrl = app.lookup(psId);
		if (vcCtrl) {
			vcCtrl.visible = pbVisible;
		}
	});
}

/************************************************
 * 영역 폭 가변 (FLUID_BREAKPOINT 이하)
 ************************************************/

/**
 * 컨트롤의 폭 제약조건을 가변/원래 값으로 전환한다. (원래 값은 최초 호출 시 userData 에 보관)
 * @param {cpr.controls.UIControl} pcCtrl 대상 컨트롤
 * @param {Boolean} pbFluid true: 가변 폭 적용, false: 원래 폭 복원
 * @param {String} psFluidWidth 가변일 때 폭 (CSS 값)
 */
function setFluidWidth(pcCtrl, pbFluid, psFluidWidth) {
	var vcParent = pcCtrl.getParent();
	if (!vcParent) return;
	
	var voConstraint = vcParent.getConstraint(pcCtrl);
	if (!voConstraint) return;
	
	var vsOrigin = pcCtrl.userData("fluid.originWidth");
	if (ValueUtil.isNull(vsOrigin)) {
		vsOrigin = voConstraint.width;
		pcCtrl.userData("fluid.originWidth", vsOrigin);
	}
	
	var vsTarget = pbFluid ? psFluidWidth : vsOrigin;
	if (voConstraint.width !== vsTarget) {
		vcParent.updateConstraint(pcCtrl, { width: vsTarget });
	}
}

/**
 * 화면 폭이 FLUID_BREAKPOINT 이하이면 FLUID_WIDTH_IDS 영역을 가변(100%)으로, 초과하면 원래 폭으로 되돌린다.
 */
function applyFluidWidth() {
	var vbFluid = window.innerWidth <= FLUID_BREAKPOINT;
	
	FLUID_WIDTH_IDS.forEach(function(psId) {
		var vcCtrl = app.lookup(psId);
		if (vcCtrl) {
			setFluidWidth(vcCtrl, vbFluid, "100%");
		}
	});
}

/*
 * "Button" 버튼(btnMMenu)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnMMenuClick(e) {
	openMobileMenu();
}

/*
 * 모바일 메뉴 상단의 닫기 버튼(btnMobileMenuClose)에서 click 이벤트 발생 시 호출.
 */
function onBtnMobileMenuCloseClick(e) {
	closeFloatPanel();
}

/*
 * 고급 검색 버튼(btnAdvSearch, btnMAdvSearch)에서 click 이벤트 발생 시 호출.
 */
function onBtnAdvSearchClick(e) {
	// btnMAdvSearch(767px 이하에서 표시)로 열면 전체 화면, btnAdvSearch로 열면 헤더(64px) 아래 전체 폭
	openAdvSearch(e.control.id == "btnMAdvSearch");
}

/************************************************
 * 플로팅 패널 (모바일 메뉴 / 고급 검색)
 ************************************************/

/**
 * 패널을 원래 자리에서 꺼내 앱 위에 띄운다. (뒤에 어두운 배경을 깔고, 배경을 누르면 닫힘)
 * 닫을 때 원래 위치로 되돌린다. 다른 패널이 떠 있으면 먼저 닫는다.
 * @param {String} psId 띄울 패널 ID
 * @param {Object} poConstraint 떠 있을 때의 위치/크기 (XY 제약)
 * @param {String} [psDimTop] 어두운 배경의 상단 위치 (기본 "0px"). 헤더를 가리지 않으려면 헤더 높이를 지정
 */
function openFloatPanel(psId, poConstraint, psDimTop) {
	if (moFloatPanel) closeFloatPanel();

	var vcPanel = app.lookup(psId);
	if (!vcPanel || vcPanel.isFloated()) return;

	var vcParent = vcPanel.getParent();
	var vcDim = new cpr.controls.Container();
	vcDim.setLayout(new cpr.controls.layouts.XYLayout());
	vcDim.style.addClass("mobile-dim");
	vcDim.addEventListener("click", closeFloatPanel);

	moFloatPanel = {
		id: psId,
		panel: vcPanel,
		parent: vcParent,
		index: vcParent.getChildren().indexOf(vcPanel),
		constraint: vcParent.getConstraint(vcPanel),
		dim: vcDim,
		blocker: null
	};

	vcPanel.visible = true;
	app.floatControl(vcDim, {
		top: psDimTop || "0px",
		right: "0px",
		bottom: "0px",
		left: "0px"
	});
	
	// 헤더를 가리지 않고 아래에서 열 때는 헤더 조작(GNB, 검색 등)을 막는 투명 덮개를 헤더 위에 올린다
	if (psDimTop && psDimTop !== "0px") {
		var vcBlocker = new cpr.controls.Container();
		vcBlocker.setLayout(new cpr.controls.layouts.XYLayout());
		vcBlocker.style.addClass("header-block");
		moFloatPanel.blocker = vcBlocker;
		app.floatControl(vcBlocker, {
			top: "0px",
			right: "0px",
			left: "0px",
			height: psDimTop
		});
	}
	app.floatControl(vcPanel, poConstraint);
	
	// 고급 검색이 열려 있는 동안 뒤의 페이지 스크롤을 막는다
	if (psId == ADV_SEARCH_ID) {
		lockPageScroll(true);
	}
}

/**
 * 페이지 스크롤을 잠그거나 푼다. (html 에 page-scroll-lock 클래스를 붙이고 떼며, 실제 overflow 값은 main.part.less 에서 지정)
 * @param {Boolean} pbLock true: 잠금, false: 해제
 */
function lockPageScroll(pbLock) {
	if (pbLock) {
		document.documentElement.classList.add("page-scroll-lock");
	} else {
		document.documentElement.classList.remove("page-scroll-lock");
	}
}

/**
 * 떠 있는 패널을 닫고 원래 위치로 되돌린다. (떠 있는 패널이 없으면 아무것도 하지 않음)
 */
function closeFloatPanel() {
	if (!moFloatPanel) return;

	var voInfo = moFloatPanel;
	moFloatPanel = null;
	lockPageScroll(false);

	voInfo.parent.insertChild(voInfo.index, voInfo.panel, voInfo.constraint);
	voInfo.panel.visible = false;
	app.getContainer().removeChild(voInfo.dim, true);
	if (voInfo.blocker) {
		app.getContainer().removeChild(voInfo.blocker, true);
	}
}

/**
 * 모바일 메뉴(grpMobileSideMenu)를 화면 좌측에 붙여 띄운다. (폭 MOBILE_MENU_WIDTH)
 */
function openMobileMenu() {
	openFloatPanel(MOBILE_MENU_ID, {
		top: "0px",
		left: "0px",
		bottom: "0px",
		width: MOBILE_MENU_WIDTH
	});
}

/**
 * 고급 검색(grpMobileAdvSearch)을 띄운다.
 * - btnAdvSearch  : 헤더 높이(ADV_SEARCH_TOP)만큼 아래에서 전체 폭으로
 * - btnMAdvSearch : 화면 전체를 차지해서 최상단에
 * @param {Boolean} pbFull true: 화면 전체, false: 헤더 아래 전체 폭
 */
function openAdvSearch(pbFull) {
	openFloatPanel(ADV_SEARCH_ID, pbFull ? {
		top: "0px",
		right: "0px",
		bottom: "0px",
		left: "0px"
	} : {
		top: ADV_SEARCH_TOP,
		right: "0px",
		left: "0px"
	}, pbFull ? "0px" : ADV_SEARCH_TOP);	// 헤더 아래로 열 때는 헤더를 딤 처리하지 않음
}
/** 고급 검색 화면(임베디드 앱 AdvancedSearch)의 닫기 버튼에서 callAppMethod("closeAdvSearch") 로 호출된다. */
exports.closeAdvSearch = closeFloatPanel;

/*
 * 모바일 알림 버튼(btnMNotification)에서 click 이벤트 발생 시 호출.
 */
function onBtnMNotificationClick(e) {
	openMobileNotification();
}

/*
 * 모바일 알림 패널 상단의 닫기 버튼(btnMobileNotiClose)에서 click 이벤트 발생 시 호출.
 */
function onBtnMobileNotiCloseClick(e) {
	closeFloatPanel();
}

/**
 * 모바일 알림 패널(grpMobileNotification)을 화면 오른쪽에 붙여 띄운다. (폭 MOBILE_NOTI_WIDTH)
 */
function openMobileNotification() {
	openFloatPanel(MOBILE_NOTI_ID, {
		top: "0px",
		right: "0px",
		bottom: "0px",
		width: MOBILE_NOTI_WIDTH
	});
}

/************************************************
 * 모바일 검색창 (btnMSearch)
 *  - 돋보기 버튼을 누르면 헤더 아래에 서치인풋이 펼쳐지고(아래 콘텐츠는 그만큼 밀려 내려감), 버튼은 X 로 바뀐다.
 *  - X 를 누르면 검색창이 접히고 다시 돋보기가 된다.
 ************************************************/

/**
 * 모바일 검색창을 열거나 닫는다. (이미 같은 상태면 아무것도 하지 않음)
 * 열 때는 서치인풋으로 포커스를 옮기고, 버튼의 아이콘(X)·접근성 라벨을 바꾼다.
 * @param {Boolean} pbOpen true: 열기, false: 닫기
 */
function setMobileSearchOpen(pbOpen) {
	var vcPanel = app.lookup(MSEARCH_PANEL_ID);
	var vcButton = app.lookup(MSEARCH_BUTTON_ID);
	if (!vcPanel || !vcButton || vcPanel.visible === pbOpen) return;

	vcPanel.visible = pbOpen;
	if (pbOpen) {
		vcButton.style.addClass(MSEARCH_OPENED_CLASS);
	} else {
		vcButton.style.removeClass(MSEARCH_OPENED_CLASS);
	}
	vcButton.fieldLabel = pbOpen ? MSEARCH_LABEL_CLOSE : MSEARCH_LABEL_OPEN;

	if (pbOpen) {
		// 보이게 된 뒤에 포커스를 줘야 하므로 화면 갱신 뒤에 실행
		cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
			var vcInput = app.lookup(MSEARCH_INPUT_ID);
			if (vcInput) {
				vcInput.focus();
			}
		});
	}
}

/*
 * "Button" 버튼(btnMSearch)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnMSearchClick(e) {
	var vcPanel = app.lookup(MSEARCH_PANEL_ID);
	if (vcPanel) {
		setMobileSearchOpen(!vcPanel.visible);
	}
}
