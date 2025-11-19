function Tabby(selector, options = {}) {
    this._selector = selector;
    this.container = document.querySelector(selector);

    if (!this.container) {
        console.error("Selector doesn't exist");
        return;
    }

    this.tabs = Array.from(this.container.querySelectorAll("a"));
    if (!this.tabs.length) {
        console.error("No tabs exist");
        return;
    }
    this.panels = this.tabs
        .map((tab) => {
            return document.querySelector(tab.getAttribute("href"));
        })
        .filter(Boolean);

    if (this.tabs.length !== this.panels.length) {
        console.error("Invalid panel selector(s)");
        return;
    }

    this.opt = Object.assign(
        {
            remember: false,
            onChange: null,
            activeClass: "tabby--active",
        },
        options
    );

    this._originalTHML = this.container.innerHTML;

    this._isChange = false;

    this._init();
}

Tabby.prototype._init = function () {
    const qpara = new URLSearchParams(location.search);
    const key = encodeURIComponent(this._selector);

    const activeTab =
        (this.opt.remember &&
            this.tabs.find(
                (tab) => tab.getAttribute("href") === qpara.get(key)
            )) ||
        this.tabs[0];

    this._activeTab(activeTab, false);
    this._currentTab = activeTab;

    this.tabs.forEach((tab) => {
        tab.onclick = (e) => {
            if (this._currentTab !== tab) {
                this._isChange = true;
                e.preventDefault();
                this._currentTab = tab;

                this._activeTab(tab);
            }
        };
    });
};

Tabby.prototype._activeTab = function (tab, updateURL = this.opt.remember) {
    this.tabs.forEach((tab) => {
        tab.closest("li").classList.remove(this.opt.activeClass);
    });
    tab.closest("li").classList.add(this.opt.activeClass);

    this.panels.forEach((panel) => {
        panel.hidden = true;
    });
    const panelActive = document.querySelector(tab.getAttribute("href"));
    panelActive.hidden = false;

    if (updateURL) {
        const qpara = new URLSearchParams(location.search);
        const key = encodeURIComponent(this._selector);
        const href = tab.getAttribute("href");

        qpara.set(key, href);
        history.replaceState(null, null, `?${qpara}`);
    }

    if (typeof this.opt.onChange === "function" && this._isChange) {
        this.opt.onChange({
            tab,
            panel: panelActive,
        });
    }
};

Tabby.prototype.switch = function (input) {
    const tabActive = this.tabs.find((tab) => {
        return tab.getAttribute("href") === input;
    });
    if (tabActive && this._currentTab !== tabActive) {
        this._activeTab(tabActive);
        this._currentTab = tabActive;
    } else {
        console.error("Invalid tab or current tab");
        return;
    }
};

Tabby.prototype.destroy = function () {
    this.container.innerHTML = this._originalTHML;
    this.container = null;
    this.tabs = null;
    this.panels.forEach((panel) => {
        panel.hidden = false;
    });
    this.panels = null;
    this._currentTab = null;
};
