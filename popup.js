{
  let { tabs } = chrome;
  
  onkeyup = e => e.keyCode === 13 && tabs.query({ active: !0, currentWindow: !0 }, ts => {
    let count = document.body.lastChild.value;
    if (!count)
      return close();

    let tab = ts[0];
    let { groupId, url } = tab;
    let result = /(?<!%[0-9A-Fa-f]{0,2})\d+(?!.*?(?<!%[0-9A-Fa-f]{0,2})\d)/.exec(url);
    if (!result)
      return close();

    let n = result[0];
    let nLen = n.length;
    let isZeroStart = n[0] === "0";
    let i = result.index;
    let s0 = url.slice(0, i);
    let s1 = url.slice(i + nLen);
    let index = tab.index;
    let add = (count = +count) > 0
      ? 1
      : (count = -count, -1);
    let promises = [tab];
    n = +n;
    i = 0;
    while (
      promises.push(tabs.create({
        url: s0 + (isZeroStart ? ((n += add) + "").padStart(nLen, "0") : n += add) + s1,
        active: !1,
        index: ++index
      })),
      n && ++i < count
    );

    Promise.all(promises).then(tabIds => {
      i = tabIds.length;
      while (i)
        tabIds[--i] = tabIds[i].id;
      groupId < 0
        ? close(tabs.group({ tabIds }))
        : tabs.query({ groupId }, tabsInGroup =>
            close(tabs.group(
              add > 0 && tabsInGroup.at(-1).active
                ? { groupId, tabIds: tabIds.concat(tabsInGroup.map(v => v.id)) }
                : add < 0 && tabsInGroup[0].active
                  ? { groupId, tabIds: tabsInGroup.map(v => v.id).concat(tabIds) }
                  : { tabIds }
            ))
          )
    });
  });
}