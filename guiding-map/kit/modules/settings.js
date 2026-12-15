/* Settings: who it is for, the principles behind it, backup (export and import), sync with your own estate, theme, Undo.
   Backup is one encrypted file (K.backup, threat model kit-backup): it always works, with or without the estate. */
(function () {
  var K = window.OSK;
  function syncBlock() {
    var c = K.syncCfg(), own = K.get("~sync", null), f = K.get("~syncFails", 0), last = K.get("~synced", null), note = K.get("~syncNote", null);
    var h = c ? "<p>" + K.esc(K.t("settings.synced", "Synced with your estate")) + (last ? K.esc(K.t("settings.synced_last", ", last at {d}", { d: last })) : "") + (own ? "" : K.esc(K.t("settings.pairing_note", " (using the Life OS pairing on this address)"))) + ".</p>" + (f > 2 ? '<p class="tag late">' + K.esc(K.t("settings.sync_fails", "The last {n} tries failed. Your data is safe here; it will catch up.", { n: f })) + "</p>" : "")
      : "<p>" + K.esc(K.t("settings.not_synced", "Not synced: your data lives on this device only. Export a backup now and then, or pair with your estate below.")) + "</p>";
    if (note) h += '<p class="muted">' + K.esc(note) + "</p>";
    h += '<details><summary>' + K.esc(K.t("settings.pair_self", "Pair this app by itself")) + '</summary><label for="syU">' + K.esc(K.t("settings.sync_address", "Sync address (in a phone app from a store, your estate's full address ending in /sync)")) + '</label><input id="syU" placeholder="/sync" value="' + K.esc((own && own.url) || "") + '">'
      + '<label for="syN">' + K.esc(K.t("settings.username", "Your user name on the estate")) + '</label><input id="syN" value="' + K.esc((own && own.user) || "") + '">'
      + '<label for="syK">' + K.esc(K.t("settings.device_key", "Device key")) + '</label><input id="syK" type="password" autocomplete="off">'
      + '<div class="btns"><button data-a="syncSave">' + K.esc(K.t("settings.pair", "Pair")) + '</button>' + (own ? '<button class="ghost" data-a="syncForget">' + K.esc(K.t("settings.forget", "Forget this pairing")) + '</button>' : "") + "</div></details>";
    return h + (c ? '<button data-a="syncNow">' + K.esc(K.t("settings.sync_now", "Sync now")) + '</button>' : "");
  }
  // The backup card: one primary (export, encrypted); the phrase shown once after the first export; a phrase asked for only
  // when a file from another device does not open with this device's own.
  function backupCard() {
    var T = function (k, d, v) { return K.esc(K.t(k, d, v)); };
    if (K._bkShow) return K.card(T("backup.phrase_title", "Your backup phrase"),
      "<p>" + T("backup.phrase_body", "Your backup is encrypted. On this device it opens by itself. To open it on a new device, you need this phrase. Keep it in your password manager, away from the file.") + "</p>"
      + '<p class="big" style="font-family:ui-monospace,monospace;letter-spacing:.06em;word-break:break-all">' + K.esc(K._bkShow) + "</p>"
      + '<button class="primary" data-a="bkSaved">' + T("backup.saved", "I have saved it") + "</button>", "hero");
    if (K._bkPending) return K.card(T("backup.open_title", "Open this backup"),
      "<p>" + T("backup.need_phrase", "This backup was made on another device. Type its backup phrase to open it.") + "</p>"
      + '<label for="bkPh">' + T("backup.phrase_label", "Backup phrase") + '</label><input id="bkPh" autocomplete="off" autocapitalize="characters" spellcheck="false" style="font-family:ui-monospace,monospace">'
      + '<div class="btns"><button class="primary" data-a="bkOpen">' + T("backup.open", "Open and restore") + '</button><button class="ghost" data-a="bkCancel">' + T("backup.cancel", "Cancel") + "</button></div>");
    var ph = K.bkPhrase(false);
    return K.card(T("settings.backup", "Backup"), '<p>' + T("backup.note", "Your data stays on this device. A backup is one encrypted file you can keep anywhere.") + '</p><div class="btns"><button class="primary" data-a="exportNow">' + T("settings.export", "Export a backup") + '</button>'
      + '<label class="file">' + T("settings.import", "Import a backup") + '<input type="file" id="impFile" accept="application/json,.json" data-c="importFile"></label></div>'
      + (K.get("lastExport", null) ? '<p class="muted">' + T("settings.last_export", "Last export {d}", { d: K.get("lastExport") }) + "</p>" : "")
      + (ph ? '<details><summary>' + T("backup.show", "Show the backup phrase") + '</summary><p class="big" style="font-family:ui-monospace,monospace;letter-spacing:.06em;word-break:break-all">' + K.esc(ph) + "</p></details>" : ""));
  }
  function restored(r) {
    K._bkPending = null; K.render();
    K.toast(r && r.plain ? K.t("backup.restored_plain", "Restored. That file was a readable copy, not encrypted: delete it, and export a new backup, which is encrypted.")
                         : K.t("settings.toast_restored", "Backup restored."));
  }
  K.module({
    id: "settings", label: function () { return K.term("settings", "Settings"); },
    render: function () {
      var p = K.get("profile", {}), ed = K.ed, h = "<h2>" + K.esc(K.term("settings", "Settings")) + "</h2>";
      h += K.lockCard();
      h += K.card(K.esc(K.t("settings.about", "About {n}", { n: ed.name })), "<p>" + K.esc(ed.tagline || "") + "</p>" + (ed.audience ? '<p class="muted">' + K.esc(K.t("settings.for", "For: ")) + K.esc(ed.audience) + "</p>" : "")
        + ((ed.principles || []).length ? "<ul class='list'>" + ed.principles.map(function (x) { return "<li><b>" + K.esc(x.name) + "</b>" + (x.core ? ' <span class="tag">' + K.esc(K.t("settings.core", "core")) + '</span>' : "") + ": " + K.esc(x.text) + "</li>"; }).join("") + "</ul>"
          + '<p class="muted">' + K.esc(K.t("settings.principles_note", "Core principles come from the estate's one shared list, so every app carries them and gets their improvements.")) + '</p>' : ""));
      if ((ed.whatsnew || []).length) h += K.card(K.esc(K.t("settings.whats_new", "What's new")), "<ul class='list'>" + ed.whatsnew.slice().reverse().map(function (n) { return "<li>" + K.esc(n.text) + ' <span class="muted">' + K.esc(n.date) + "</span></li>"; }).join("") + "</ul>");
      var L = K.langs();
      h += K.card(K.esc(K.t("settings.language", "Language")), "<p class='muted'>" + K.esc(K.t("settings.language_note", "Your choice is remembered on this device. Anything not translated yet shows in English.")) + "</p><div class='btns'>"
        + Object.keys(L).map(function (k) { var on = k === K.lang;
          return '<button data-a="setLang" data-x="' + K.esc(k) + '" aria-pressed="' + on + '" lang="' + K.esc(k) + '"' + (on ? ' class="primary"' : "") + ">" + K.esc(L[k].name || k)
            + (L[k].status === "beta" ? " · " + K.esc(K.t("lang.beta", "beta")) : "") + "</button>"; }).join("") + "</div>");
      h += K.card(K.esc(K.t("settings.you", "You")), '<label for="pfName">' + K.esc(K.t("settings.first_name", "First name")) + '</label><input id="pfName" value="' + K.esc(p.name || "") + '"><label for="pfOrg">' + K.esc(K.t("settings.org", "Organisation")) + '</label><input id="pfOrg" value="' + K.esc(p.org || "") + '"><button data-a="profileSave">' + K.esc(K.t("settings.save", "Save")) + '</button>');
      h += backupCard();
      h += K.card(K.esc(K.t("settings.sync", "Sync")), syncBlock());
      h += K.card(K.esc(K.t("settings.look_undo", "Look and undo")), '<div class="btns"><button data-a="theme">' + K.esc(K.t("settings.theme", "Light or dark")) + '</button><button data-a="undo">' + K.esc(K.t("settings.undo", "Undo the last change")) + '</button></div>');
      return h;
    },
    next: function () {
      if (K.syncCfg()) return null;
      var le = K.get("lastExport", null), st = K.get("started", K.ymd());
      if ((le && K.days(le) > 30) || (!le && K.days(st) > 7 && K.keys().length > 5)) return { score: 28, text: K.t("settings.next_backup", "Export a backup (one tap)"), why: le ? K.t("settings.next_backup_why_recent", "Last backup {d}.", { d: le }) : K.t("settings.next_backup_why_none", "Nothing is synced and there is no backup yet."), go: "settings" };
      return null;
    },
    acts: {
      lockOn: function () { K.lockStart(); },
      lockSaved: function () { K._phrase = null; K.render(); },
      lockNowBtn: function () { K.lockNow(); },
      lockOff: function () { K.lockDisable().then(function () { K.toast(K.t("lock.off_done", "The lock is off.")); }).catch(function (e) { K.toast(e.message); }); },
      lockIdleSet: function (x) { K.lockIdle(parseInt(x, 10) || 300); K.render(); },
      setLang: function (l) { K.setLang(l); },
      exportNow: function () {
        var first = !K.get("~bkshown", null);
        K.backup().then(function (text) {
          var blob = new Blob([text], { type: "application/json" });
          var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = (K.ed.id || "app") + "-backup-" + K.ymd() + "-encrypted.json";
          document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
          K.set("lastExport", K.ymd(), { noUndo: true });
          if (first) { K.set("~bkshown", K.ymd(), { noUndo: true }); K._bkShow = K.bkPhrase(false); }
          K.render();
          K.toast(K.t("backup.toast_exported", "Encrypted backup saved to your downloads."));
        }).catch(function (e) { K.toast(e.message); });
      },
      bkSaved: function () { K._bkShow = null; K.render(); },
      importFile: function (_x, el) {
        var f = el.files && el.files[0]; if (!f) return;
        var r = new FileReader();
        r.onload = function () {
          K.restore(r.result).then(restored).catch(function (e) {
            if (e.need === "phrase") { K._bkPending = r.result; K.render(); return; }
            K.toast(K.t("settings.toast_not_restored", "Not restored: {e}", { e: e.message }));
          });
        };
        r.readAsText(f);
      },
      bkOpen: function () {
        var p = K.val("bkPh"); if (!p || !K._bkPending) return;
        K.restore(K._bkPending, p).then(restored).catch(function (e) { K.toast(e.message); });
      },
      bkCancel: function () { K._bkPending = null; K.render(); },
      syncSave: function () {
        var u = K.val("syU"), n = K.val("syN"), k = K.val("syK");
        if (!u || !n || !k) { K.toast(K.t("settings.toast_need_all", "All three are needed: address, user name and key.")); return; }
        K.set("~sync", { url: u, user: n, key: k }); K.pull().then(function () { K.render(); }); K.toast(K.t("settings.toast_paired", "Paired. Syncing now."));
      },
      syncForget: function () { K.set("~sync", null); K.render(); },
      syncNow: function () { K.pull().then(function () { K.render(); K.toast(K.get("~syncFails", 0) ? K.t("settings.toast_unreachable", "Could not reach the estate. Your data is safe here.") : K.t("settings.toast_synced", "Synced.")); }); }
    }
  });
})();
