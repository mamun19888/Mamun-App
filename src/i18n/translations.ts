import { AccentKey, LanguageCode, SipRegistrationState } from '../types/kothon';

export const ACCENT_OPTIONS: Record<
  AccentKey,
  { hex: string; labelEn: string; labelBn: string }
> = {
  cyan: { hex: '#36D9E8', labelEn: 'Neon Cyan', labelBn: 'নিয়ন সায়ান' },
  blue: { hex: '#278BFF', labelEn: 'Electric Blue', labelBn: 'ইলেকট্রিক ব্লু' },
  violet: { hex: '#795BFF', labelEn: 'Royal Violet', labelBn: 'রয়্যাল ভায়োলেট' },
  gold: { hex: '#D6B46A', labelEn: 'Accent Gold', labelBn: 'অ্যাকসেন্ট গোল্ড' },
};

export interface BilingualStrings {
  brandName: string;
  taglineBn: string;
  taglineEn: string;
  webTestBadge: string;
  nav: {
    home: string;
    keypad: string;
    recents: string;
    contacts: string;
    settings: string;
  };
  common: {
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    add: string;
    close: string;
    search: string;
    clear: string;
    resetSample: string;
    nativeOnly: string;
    previewOnly: string;
    testDataTag: string;
    installApp: string;
    iosInstall: string;
    offlineBanner: string;
    themeDark: string;
    themeLight: string;
    manageAccounts: string;
    chromeGuide: string;
    limitations: string;
  };
  home: {
    registrationTitle: string;
    activeAccountLabel: string;
    noAccount: string;
    balanceLabel: string;
    balanceUnavailable: string;
    quickDial: string;
    accountManager: string;
    previewActiveCall: string;
    previewCallWaiting: string;
    networkTitle: string;
    networkOnline: string;
    networkOffline: string;
    mediaQualityTitle: string;
    mediaQualityIdle: string;
    mediaQualityDesc: string;
    callStatsTitle: string;
    total: string;
    incoming: string;
    outgoing: string;
    missed: string;
    recentCallsTitle: string;
    favoriteContactsTitle: string;
    viewAll: string;
    webrtcBridgeTitle: string;
    webrtcBridgeDesc: string;
  };
  keypad: {
    outgoingAccount: string;
    inputPlaceholder: string;
    callButton: string;
    backspace: string;
    copy: string;
    paste: string;
    speedDial: string;
    dtmfAudioOn: string;
    dtmfAudioOff: string;
    nativeSipNoticeTitle: string;
    nativeSipNoticeBody: string;
    noWssAccountBody: string;
    openCallPreviewBtn: string;
    openAccountsBtn: string;
  };
  recents: {
    title: string;
    subtitle: string;
    filterAll: string;
    filterIncoming: string;
    filterOutgoing: string;
    filterMissed: string;
    filterRejected: string;
    emptyTitle: string;
    emptyBody: string;
    clearHistory: string;
    restoreSamples: string;
    redial: string;
  };
  contacts: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    filterAll: string;
    filterFavorites: string;
    filterSip: string;
    addContact: string;
    emptyTitle: string;
    emptyBody: string;
    nativeSyncNote: string;
    nameLabel: string;
    orgLabel: string;
    phoneLabel: string;
    sipUriLabel: string;
    callSip: string;
  };
  accounts: {
    title: string;
    subtitle: string;
    addAccount: string;
    editAccount: string;
    displayName: string;
    username: string;
    passwordMemoryOnly: string;
    domain: string;
    port: string;
    transport: string;
    wsUrl: string;
    stunServer: string;
    setDefault: string;
    defaultLabel: string;
    registerWss: string;
    disconnectWss: string;
    nativeTransportWarn: string;
    securityNote: string;
    emptyTitle: string;
    emptyBody: string;
  };
  settings: {
    title: string;
    subtitle: string;
    appearanceSection: string;
    languageLabel: string;
    themeLabel: string;
    accentLabel: string;
    sipAccountSection: string;
    networkAudioSection: string;
    nativeCapabilitiesSection: string;
    deploymentDocsSection: string;
    dtmfToneLabel: string;
    preferOpusLabel: string;
    preferG711Label: string;
    wifiOnlyLabel: string;
    autoReregisterLabel: string;
    callWaitingLabel: string;
    stunTraversalLabel: string;
    srtpLabel: string;
    batteryModeLabel: string;
    recordingConsentLabel: string;
  };
  callUi: {
    previewBanner: string;
    liveBanner: string;
    mute: string;
    unmute: string;
    hold: string;
    resume: string;
    speaker: string;
    keypad: string;
    addCall: string;
    transfer: string;
    recordNativeOnly: string;
    endCall: string;
    waitingTitle: string;
    waitingSubtitle: string;
    currentCallLabel: string;
    incomingWaitingLabel: string;
    holdAndAccept: string;
    endAndAccept: string;
    declineBusy: string;
    swapCalls: string;
    conferenceNativeOnly: string;
  };
}

export const STRINGS: Record<LanguageCode, BilingualStrings> = {
  en: {
    brandName: 'KOTHON',
    taglineBn: 'কথা হোক সীমাহীন।',
    taglineEn: 'CONNECT BEYOND LIMITS.',
    webTestBadge: 'WEB TEST VERSION',
    nav: {
      home: 'Home',
      keypad: 'Keypad',
      recents: 'Recents',
      contacts: 'Contacts',
      settings: 'Settings',
    },
    common: {
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      add: 'Add',
      close: 'Close',
      search: 'Search',
      clear: 'Clear',
      resetSample: 'Restore Sample Data',
      nativeOnly: 'Native Android Only',
      previewOnly: 'UI Preview Only',
      testDataTag: 'Local Test Data',
      installApp: 'Install PWA',
      iosInstall: 'Add to Home Screen',
      offlineBanner: 'Offline — Cached PWA shell and local test data active.',
      themeDark: 'Dark Theme',
      themeLight: 'Light Theme',
      manageAccounts: 'SIP Accounts',
      chromeGuide: 'Android Chrome Guide',
      limitations: 'Known Limitations',
    },
    home: {
      registrationTitle: 'SIP Connection Status',
      activeAccountLabel: 'Active SIP Account',
      noAccount: 'No SIP account configured',
      balanceLabel: 'Account Balance',
      balanceUnavailable: 'Unavailable in Web Test Version',
      quickDial: 'Quick Dial',
      accountManager: 'SIP Accounts',
      previewActiveCall: 'Preview Active Call UI',
      previewCallWaiting: 'Preview Call Waiting UI',
      networkTitle: 'Network Path',
      networkOnline: 'Browser Online',
      networkOffline: 'Offline',
      mediaQualityTitle: 'Media & Codec',
      mediaQualityIdle: 'Idle (No Active Session)',
      mediaQualityDesc: 'Opus / G.711 active only during real WebRTC WSS or Android PJSIP calls',
      callStatsTitle: 'Call Statistics (Local Test Log)',
      total: 'Total',
      incoming: 'Incoming',
      outgoing: 'Outgoing',
      missed: 'Missed',
      recentCallsTitle: 'Recent Calls',
      favoriteContactsTitle: 'Favorite Contacts',
      viewAll: 'View All',
      webrtcBridgeTitle: 'WebRTC SIP-over-WebSocket Module',
      webrtcBridgeDesc:
        'Native UDP/TCP/TLS PJSIP sockets cannot run inside browsers. To test live signaling in Chrome, configure a compatible wss:// SIP provider in SIP Account Manager.',
    },
    keypad: {
      outgoingAccount: 'Outgoing Account',
      inputPlaceholder: 'Phone number or sip:user@domain',
      callButton: 'Place Call',
      backspace: 'Backspace',
      copy: 'Copy',
      paste: 'Paste',
      speedDial: 'Speed Dial',
      dtmfAudioOn: 'Keypad Tones On',
      dtmfAudioOff: 'Keypad Tones Off',
      nativeSipNoticeTitle: 'Web Test Version — Real SIP Execution Guard',
      nativeSipNoticeBody:
        'UDP/TCP/TLS SIP accounts require the native KOTHON Android app with compiled PJSIP (libpjsua2.so). Browsers cannot open raw UDP/TCP SIP sockets.',
      noWssAccountBody:
        'Select or register a compatible WebRTC (wss://) SIP account in SIP Account Manager to place a real browser call, or open the Active Call UI layout preview below.',
      openCallPreviewBtn: 'Open Active Call UI Preview (No Audio)',
      openAccountsBtn: 'Open SIP Account Manager',
    },
    recents: {
      title: 'Recent Calls',
      subtitle: 'Local test call records stored in your browser (not live carrier/SIP CDRs).',
      filterAll: 'All',
      filterIncoming: 'Incoming',
      filterOutgoing: 'Outgoing',
      filterMissed: 'Missed',
      filterRejected: 'Rejected',
      emptyTitle: 'No matching call records',
      emptyBody: 'Use Restore Sample Data to reload test call records or filter another direction.',
      clearHistory: 'Clear All',
      restoreSamples: 'Restore Sample Data',
      redial: 'Dial',
    },
    contacts: {
      title: 'Contacts',
      subtitle: 'Local test directory for search, speed-dial, and SIP URI dialing.',
      searchPlaceholder: 'Search name, phone, SIP URI, or organization...',
      filterAll: 'All',
      filterFavorites: 'Favorites',
      filterSip: 'SIP URIs',
      addContact: 'Add Contact',
      emptyTitle: 'No contacts found',
      emptyBody: 'Adjust your search query or add a local test contact.',
      nativeSyncNote:
        'On-device Android ContactsContract synchronization is Native Android Only. Browser entries remain strictly local to this device.',
      nameLabel: 'Full Name',
      orgLabel: 'Organization / Role',
      phoneLabel: 'Phone Number',
      sipUriLabel: 'SIP URI',
      callSip: 'Dial URI',
    },
    accounts: {
      title: 'SIP Account Manager',
      subtitle: 'Manage local SIP profiles and test optional WebRTC SIP-over-WebSocket (wss://) registration.',
      addAccount: 'Add SIP Account',
      editAccount: 'Edit SIP Account',
      displayName: 'Display Name',
      username: 'SIP Username / Extension',
      passwordMemoryOnly: 'SIP Password (session memory only — never saved to localStorage)',
      domain: 'SIP Domain / Registrar',
      port: 'Port',
      transport: 'Transport',
      wsUrl: 'WebSocket URL (wss://... for browser WebRTC SIP)',
      stunServer: 'STUN Server',
      setDefault: 'Set Default',
      defaultLabel: 'Default',
      registerWss: 'Connect WSS',
      disconnectWss: 'Disconnect',
      nativeTransportWarn:
        'UDP, TCP, and raw TLS SIP transports require Native Android PJSIP and cannot connect from a web browser.',
      securityNote:
        'Security notice: Hardware Android Keystore encryption is Native Android Only. In this Web Test Edition, SIP passwords are kept strictly in RAM for the current session and never written to localStorage or source code.',
      emptyTitle: 'No SIP accounts added',
      emptyBody: 'Add a WSS WebRTC SIP test endpoint or a native Android reference profile.',
    },
    settings: {
      title: 'Settings',
      subtitle: 'Persistent browser preferences synced to localStorage.',
      appearanceSection: 'Theme, Accent & Language',
      languageLabel: 'Interface Language',
      themeLabel: 'Color Theme',
      accentLabel: 'Accent Color',
      sipAccountSection: 'SIP Account & WebRTC Module',
      networkAudioSection: 'Audio, Codecs & Network Preferences',
      nativeCapabilitiesSection: 'Native Android Only Capabilities',
      deploymentDocsSection: 'Android Chrome & Documentation',
      dtmfToneLabel: 'Web Audio DTMF Keypad Tones',
      preferOpusLabel: 'Prefer Opus HD Codec (SDP / PJSIP)',
      preferG711Label: 'Fallback G.711 PCMU/PCMA',
      wifiOnlyLabel: 'Wi-Fi Only VoIP Mode',
      autoReregisterLabel: 'Auto Re-register on Network Change',
      callWaitingLabel: 'SIP Call Waiting',
      stunTraversalLabel: 'STUN / ICE NAT Traversal',
      srtpLabel: 'Prefer SRTP Media Encryption',
      batteryModeLabel: 'Battery-Optimized Keep-Alive',
      recordingConsentLabel: 'Call Recording Consent Banner',
    },
    callUi: {
      previewBanner: 'UI PREVIEW ONLY · NO LIVE SIP AUDIO OR MEDIA',
      liveBanner: 'LIVE WEBRTC WSS SESSION',
      mute: 'Mute',
      unmute: 'Unmute',
      hold: 'Hold',
      resume: 'Resume',
      speaker: 'Audio Route',
      keypad: 'Keypad',
      addCall: 'Wait Test',
      transfer: 'Transfer',
      recordNativeOnly: 'Record (Native)',
      endCall: 'End Call',
      waitingTitle: 'Call Waiting UI',
      waitingSubtitle: 'Secondary incoming SIP call state while another call is active.',
      currentCallLabel: 'Active / Primary Call',
      incomingWaitingLabel: 'Incoming Waiting Call',
      holdAndAccept: 'Hold & Accept',
      endAndAccept: 'End & Accept',
      declineBusy: 'Decline (486 Busy)',
      swapCalls: 'Swap Active Leg',
      conferenceNativeOnly: 'Conference Bridge (Native PJSIP Only)',
    },
  },
  bn: {
    brandName: 'কথন',
    taglineBn: 'কথা হোক সীমাহীন।',
    taglineEn: 'CONNECT BEYOND LIMITS.',
    webTestBadge: 'ওয়েব টেস্ট সংস্করণ',
    nav: {
      home: 'হোম',
      keypad: 'কিপ্যাড',
      recents: 'সাম্প্রতিক',
      contacts: 'পরিচিতি',
      settings: 'সেটিংস',
    },
    common: {
      save: 'সংরক্ষণ',
      cancel: 'বাতিল',
      delete: 'মুছুন',
      edit: 'সম্পাদনা',
      add: 'যোগ করুন',
      close: 'বন্ধ',
      search: 'খুঁজুন',
      clear: 'পরিষ্কার',
      resetSample: 'নমুনা ডেটা ফিরিয়ে আনুন',
      nativeOnly: 'শুধুমাত্র নেটিভ Android',
      previewOnly: 'শুধুমাত্র UI প্রিভিউ',
      testDataTag: 'লোকাল টেস্ট ডেটা',
      installApp: 'PWA ইনস্টল করুন',
      iosInstall: 'হোম স্ক্রিনে যোগ করুন',
      offlineBanner: 'অফলাইন — ক্যাশ করা PWA শেল ও লোকাল টেস্ট ডেটা চালু আছে।',
      themeDark: 'ডার্ক থিম',
      themeLight: 'লাইট থিম',
      manageAccounts: 'SIP অ্যাকাউন্ট',
      chromeGuide: 'Android Chrome গাইড',
      limitations: 'জানা সীমাবদ্ধতা',
    },
    home: {
      registrationTitle: 'SIP সংযোগের অবস্থা',
      activeAccountLabel: 'সক্রিয় SIP অ্যাকাউন্ট',
      noAccount: 'কোনো SIP অ্যাকাউন্ট কনফিগার করা নেই',
      balanceLabel: 'অ্যাকাউন্ট ব্যালেন্স',
      balanceUnavailable: 'ওয়েব টেস্ট সংস্করণে প্রযোজ্য নয়',
      quickDial: 'কুইক ডায়াল',
      accountManager: 'SIP অ্যাকাউন্ট',
      previewActiveCall: 'সক্রিয় কল UI প্রিভিউ',
      previewCallWaiting: 'কল ওয়েটিং UI প্রিভিউ',
      networkTitle: 'নেটওয়ার্ক পথ',
      networkOnline: 'ব্রাউজার অনলাইন',
      networkOffline: 'অফলাইন',
      mediaQualityTitle: 'মিডিয়া ও কোডেক',
      mediaQualityIdle: 'নিষ্ক্রিয় (কোনো সক্রিয় কল নেই)',
      mediaQualityDesc: 'শুধুমাত্র বাস্তব WebRTC WSS বা Android PJSIP কলে Opus / G.711 সক্রিয় হয়',
      callStatsTitle: 'কল পরিসংখ্যান (লোকাল টেস্ট লগ)',
      total: 'মোট',
      incoming: 'আগত',
      outgoing: 'বহিরাগমন',
      missed: 'মিসড',
      recentCallsTitle: 'সাম্প্রতিক কল',
      favoriteContactsTitle: 'পছন্দের পরিচিতি',
      viewAll: 'সব দেখুন',
      webrtcBridgeTitle: 'WebRTC SIP-over-WebSocket মডিউল',
      webrtcBridgeDesc:
        'ব্রাউজারে নেটিভ UDP/TCP/TLS PJSIP সকেট চলে না। Chrome-এ লাইভ সিগন্যালিং পরীক্ষা করতে SIP অ্যাকাউন্ট ম্যানেজারে একটি সামঞ্জস্যপূর্ণ wss:// প্রোভাইডার যুক্ত করুন।',
    },
    keypad: {
      outgoingAccount: 'আউটগোয়িং অ্যাকাউন্ট',
      inputPlaceholder: 'নম্বর অথবা sip:user@domain',
      callButton: 'কল করুন',
      backspace: 'মুছুন',
      copy: 'কপি',
      paste: 'পেস্ট',
      speedDial: 'স্পিড ডায়াল',
      dtmfAudioOn: 'কিপ্যাড টোন চালু',
      dtmfAudioOff: 'কিপ্যাড টোন বন্ধ',
      nativeSipNoticeTitle: 'ওয়েব টেস্ট সংস্করণ — বাস্তব SIP সুরক্ষা বার্তা',
      nativeSipNoticeBody:
        'UDP/TCP/TLS SIP অ্যাকাউন্টের জন্য কম্পাইল করা PJSIP (libpjsua2.so) সহ নেটিভ KOTHON Android অ্যাপ প্রয়োজন। ব্রাউজার কাঁচা UDP/TCP SIP সকেট খুলতে পারে না।',
      noWssAccountBody:
        'ব্রাউজারে আসল কল করতে SIP অ্যাকাউন্ট ম্যানেজার থেকে একটি WebRTC (wss://) অ্যাকাউন্ট রেজিস্টার করুন, অথবা নিচ থেকে Active Call UI প্রিভিউ দেখুন।',
      openCallPreviewBtn: 'Active Call UI প্রিভিউ দেখুন (অডিও নেই)',
      openAccountsBtn: 'SIP অ্যাকাউন্ট ম্যানেজার খুলুন',
    },
    recents: {
      title: 'সাম্প্রতিক কল',
      subtitle: 'আপনার ব্রাউজারে সংরক্ষিত লোকাল টেস্ট কল রেকর্ড (লাইভ SIP CDR নয়)।',
      filterAll: 'সব',
      filterIncoming: 'আগত',
      filterOutgoing: 'বহিরাগমন',
      filterMissed: 'মিসড',
      filterRejected: 'প্রত্যাখ্যাত',
      emptyTitle: 'কোনো কল রেকর্ড পাওয়া যায়নি',
      emptyBody: 'টেস্ট কল তালিকা ফিরে পেতে "নমুনা ডেটা ফিরিয়ে আনুন" চাপুন।',
      clearHistory: 'সব মুছুন',
      restoreSamples: 'নমুনা ডেটা ফিরিয়ে আনুন',
      redial: 'ডায়াল',
    },
    contacts: {
      title: 'পরিচিতি',
      subtitle: 'অনুসন্ধান, স্পিড ডায়াল এবং SIP URI পরীক্ষার জন্য লোকাল টেস্ট ডিরেক্টরি।',
      searchPlaceholder: 'নাম, নম্বর, SIP URI বা প্রতিষ্ঠান খুঁজুন...',
      filterAll: 'সব',
      filterFavorites: 'পছন্দ',
      filterSip: 'SIP URI',
      addContact: 'পরিচিতি যোগ করুন',
      emptyTitle: 'কোনো পরিচিতি পাওয়া যায়নি',
      emptyBody: 'অনুসন্ধান পরিবর্তন করুন অথবা নতুন টেস্ট পরিচিতি যোগ করুন।',
      nativeSyncNote:
        'ডিভাইসের Android ContactsContract সিঙ্ক শুধুমাত্র নেটিভ Android অ্যাপে কাজ করে। এখানে থাকা সব পরিচিতি কেবল আপনার ব্রাউজারে সংরক্ষিত।',
      nameLabel: 'পূর্ণ নাম',
      orgLabel: 'প্রতিষ্ঠান / পদবী',
      phoneLabel: 'ফোন নম্বর',
      sipUriLabel: 'SIP URI',
      callSip: 'ডায়াল URI',
    },
    accounts: {
      title: 'SIP অ্যাকাউন্ট ম্যানেজার',
      subtitle: 'লোকাল SIP প্রোফাইল পরিচালনা করুন এবং ঐচ্ছিক WebRTC SIP-over-WebSocket (wss://) পরীক্ষা করুন।',
      addAccount: 'SIP অ্যাকাউন্ট যোগ করুন',
      editAccount: 'SIP অ্যাকাউন্ট সম্পাদনা',
      displayName: 'প্রদর্শন নাম',
      username: 'SIP ইউজারনেম / এক্সটেনশন',
      passwordMemoryOnly: 'SIP পাসওয়ার্ড (শুধু বর্তমান সেশন মেমোরিতে — localStorage-এ সংরক্ষিত হয় না)',
      domain: 'SIP ডোমেইন / রেজিস্ট্রার',
      port: 'পোর্ট',
      transport: 'ট্রান্সপোর্ট',
      wsUrl: 'WebSocket URL (ব্রাউজার WebRTC SIP-এর জন্য wss://...)',
      stunServer: 'STUN সার্ভার',
      setDefault: 'ডিফল্ট করুন',
      defaultLabel: 'ডিফল্ট',
      registerWss: 'WSS সংযোগ',
      disconnectWss: 'বিচ্ছিন্ন করুন',
      nativeTransportWarn:
        'UDP, TCP এবং raw TLS SIP ট্রান্সপোর্ট শুধুমাত্র নেটিভ Android PJSIP-তে কাজ করে; ওয়েব ব্রাউজারে নয়।',
      securityNote:
        'নিরাপত্তা বার্তা: হার্ডওয়্যার Android Keystore এনক্রিপশন শুধুমাত্র নেটিভ Android অ্যাপে রয়েছে। এই ওয়েব টেস্ট সংস্করণে পাসওয়ার্ড কখনোই localStorage বা কোডে সংরক্ষিত হয় না।',
      emptyTitle: 'কোনো SIP অ্যাকাউন্ট নেই',
      emptyBody: 'একটি WSS WebRTC SIP টেস্ট এন্ডপয়েন্ট বা নেটিভ Android রেফারেন্স প্রোফাইল যোগ করুন।',
    },
    settings: {
      title: 'সেটিংস',
      subtitle: 'ব্রাউজারের localStorage-এ সংরক্ষিত স্থায়ী পছন্দসমূহ।',
      appearanceSection: 'থিম, অ্যাকসেন্ট ও ভাষা',
      languageLabel: 'ইন্টারফেস ভাষা',
      themeLabel: 'কালার থিম',
      accentLabel: 'অ্যাকসেন্ট রঙ',
      sipAccountSection: 'SIP অ্যাকাউন্ট ও WebRTC মডিউল',
      networkAudioSection: 'অডিও, কোডেক ও নেটওয়ার্ক পছন্দ',
      nativeCapabilitiesSection: 'শুধুমাত্র নেটিভ Android সুবিধাসমূহ',
      deploymentDocsSection: 'Android Chrome গাইড ও সীমাবদ্ধতা',
      dtmfToneLabel: 'ওয়েব অডিও DTMF কিপ্যাড টোন',
      preferOpusLabel: 'Opus HD কোডেক অগ্রাধিকার',
      preferG711Label: 'G.711 PCMU/PCMA ফলব্যাক',
      wifiOnlyLabel: 'শুধুমাত্র Wi-Fi VoIP মোড',
      autoReregisterLabel: 'নেটওয়ার্ক পরিবর্তনে স্বয়ংক্রিয় পুনঃনিবন্ধন',
      callWaitingLabel: 'SIP কল ওয়েটিং',
      stunTraversalLabel: 'STUN / ICE NAT ট্রাভার্সাল',
      srtpLabel: 'SRTP মিডিয়া এনক্রিপশন অগ্রাধিকার',
      batteryModeLabel: 'ব্যাটারি-বান্ধব Keep-Alive',
      recordingConsentLabel: 'কল রেকর্ডিং সম্মতি সতর্কতা',
    },
    callUi: {
      previewBanner: 'শুধুমাত্র UI প্রিভিউ · কোনো লাইভ SIP অডিও বা মিডিয়া নেই',
      liveBanner: 'লাইভ WEBRTC WSS কল',
      mute: 'মিউট',
      unmute: 'আনমিউট',
      hold: 'হোল্ড',
      resume: 'চালু করুন',
      speaker: 'অডিও আউটপুট',
      keypad: 'কিপ্যাড',
      addCall: 'ওয়েটিং টেস্ট',
      transfer: 'ট্রান্সফার',
      recordNativeOnly: 'রেকর্ড (নেটিভ)',
      endCall: 'কল শেষ করুন',
      waitingTitle: 'কল ওয়েটিং UI',
      waitingSubtitle: 'একটি কল চালু থাকা অবস্থায় দ্বিতীয় আগত SIP কলের স্ক্রিন।',
      currentCallLabel: 'বর্তমান / প্রধান কল',
      incomingWaitingLabel: 'অপেক্ষমাণ আগত কল',
      holdAndAccept: 'হোল্ড করে গ্রহণ',
      endAndAccept: 'বর্তমান শেষ করে গ্রহণ',
      declineBusy: 'প্রত্যাখ্যান (486 Busy)',
      swapCalls: 'কল পরিবর্তন (Swap)',
      conferenceNativeOnly: 'কনফারেন্স ব্রিজ (শুধুমাত্র নেটিভ PJSIP)',
    },
  },
};

export function getRegistrationStatusText(
  state: SipRegistrationState,
  lang: LanguageCode,
  detail?: string
): { label: string; tone: 'emerald' | 'amber' | 'rose' | 'slate' } {
  const isBn = lang === 'bn';
  switch (state) {
    case 'connected':
      return {
        label: isBn
          ? `সংযুক্ত (WebRTC WSS 200 OK)${detail ? ` · ${detail}` : ''}`
          : `Connected (WebRTC WSS 200 OK)${detail ? ` · ${detail}` : ''}`,
        tone: 'emerald',
      };
    case 'registering':
      return {
        label: isBn ? 'রেজিস্টার হচ্ছে (WSS)...' : 'Registering (WSS)...',
        tone: 'amber',
      };
    case 'auth_failed':
      return {
        label: isBn
          ? `প্রমাণীকরণ ব্যর্থ${detail ? ` (${detail})` : ''}`
          : `Authentication Failed${detail ? ` (${detail})` : ''}`,
        tone: 'rose',
      };
    case 'network_error':
      return {
        label: isBn
          ? `নেটওয়ার্ক ত্রুটি${detail ? ` (${detail})` : ''}`
          : `Network Error${detail ? ` (${detail})` : ''}`,
        tone: 'rose',
      };
    case 'disconnected':
    default:
      return {
        label: isBn
          ? 'বিচ্ছিন্ন · ওয়েব টেস্ট সংস্করণ'
          : 'Disconnected · Web Test Mode',
        tone: 'slate',
      };
  }
}
