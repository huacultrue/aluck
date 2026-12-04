const config = require('./config.js');
let rewarded = null;

function getRewarded() {
  if (rewarded !== null) return rewarded;
  if (!config.rewardedVideoAdUnitId || !wx.createRewardedVideoAd) { rewarded = false; return rewarded; }
  rewarded = wx.createRewardedVideoAd({ adUnitId: config.rewardedVideoAdUnitId });
  rewarded.onError(err => console.warn('ad error:', err));
  return rewarded;
}

// onResult(ok, mode)：mode = 'ad' 正常广告流程 / 'test' 未配置广告位直接放行 / 'fail' 加载失败
function showRewarded(onResult) {
  const ad = getRewarded();
  if (!ad) { onResult(true, 'test'); return; }
  let done = false;
  const onClose = res => {
    if (done) return; done = true;
    ad.offClose(onClose);
    onResult(!!(res && res.isEnded), 'ad');
  };
  ad.onClose(onClose);
  ad.show().catch(() => {
    ad.load().then(() => ad.show()).catch(() => {
      if (!done) { done = true; ad.offClose(onClose); onResult(false, 'fail'); }
    });
  });
}

module.exports = { showRewarded, hasAd: () => !!getRewarded() };
