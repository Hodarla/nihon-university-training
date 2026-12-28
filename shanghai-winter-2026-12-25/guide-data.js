/* Each published entry corresponds to a reviewed whole-body motion, never an idle substitute.
   variants indicate the actual artist-rendered era; no silent substitution of another technique. */
window.GOJO_GUIDES = {
  jog: {
    variants: {
      student:"gojo-anime/student-run.webp",
      teacher:"gojo-anime/teacher-run.webp",
      unmasked:"gojo-anime/unmasked-run.webp",
    },
    ms:95, note:"輕鬆跑姿參考；動畫速度不等於課表配速。",
    steps:[
      {title:"髖位",cue:"保持骨盆自然抬高，軀幹微前傾，不持續屈膝下沉。"},
      {title:"擺臂",cue:"肩頸放鬆，手腳反向協調，手臂自然前後擺動。"},
      {title:"腳步",cue:"輕柔交替落地，落點接近身體重心，保持步頻協調。"},
    ]},
  swing: {
    "variants": {
      "unmasked": "gojo-guides/unmasked-swing.webp"
    },
    "ms": 130,
    "note": "扶固定支點，前後擺腿，不強求幅度。",
    "steps": [
      {
        "frame": 0,
        "title": "準備",
        "cue": "支撐腳站穩，扶固定支點。"
      },
      {
        "frame": 4,
        "title": "向前擺",
        "cue": "從髖部帶動，不彎腰代償。"
      },
      {
        "frame": 8,
        "title": "回中",
        "cue": "控制回到身體下方。"
      },
      {
        "frame": 12,
        "title": "向後擺",
        "cue": "適度向後擺，髖與軀幹保持穩定。"
      }
    ]
  },
  hip: {
    "variants": {
      "unmasked": "gojo-guides/unmasked-hip.webp"
    },
    "ms": 130,
    "note": "動態髖活動；兩側交換。",
    "steps": [
      {
        "frame": 0,
        "title": "準備",
        "cue": "單腳站穩，手輕扶支點。"
      },
      {
        "frame": 4,
        "title": "提膝",
        "cue": "將活動腿提起，維持骨盆水平。"
      },
      {
        "frame": 7,
        "title": "開髖",
        "cue": "提膝向外轉開，不強壓幅度。"
      },
      {
        "frame": 12,
        "title": "回正",
        "cue": "將膝蓋收回正面後慢慢放下。"
      }
    ]
  },
  skip: {
    "variants": {
      "unmasked": "gojo-guides/unmasked-skip.webp"
    },
    "ms": 130,
    "note": "A-Skip 動作參考；小跳與節拍由教練確認。",
    "steps": [
      {
        "frame": 0,
        "title": "準備",
        "cue": "身體直立，手臂自然擺動。"
      },
      {
        "frame": 3,
        "title": "提膝",
        "cue": "提膝、勾腳，對側擺臂。"
      },
      {
        "frame": 5,
        "title": "落地換側",
        "cue": "支撐腳小跳，再自然換側。"
      }
    ]
  },
  ankle: {
    "variants": {
      "unmasked": "gojo-guides/unmasked-ankle.webp"
    },
    "ms": 130,
    "note": "踝關節主動活動；只在舒適範圍。",
    "steps": [
      {
        "frame": 0,
        "title": "固定支撐",
        "cue": "扶穩，提起活動腳，膝部穩定。"
      },
      {
        "frame": 4,
        "title": "踝部活動",
        "cue": "腳尖下壓與勾腳交替，不甩膝。"
      },
      {
        "frame": 11,
        "title": "控制回位",
        "cue": "在可控範圍緩慢回到起始角度。"
      }
    ]
  },
  balance: {
    "variants": {
      "unmasked": "gojo-guides/unmasked-balance.webp"
    },
    "ms": 130,
    "note": "單腳站立姿勢參考；動畫秒數不等於30秒。",
    "steps": [
      {
        "frame": 0,
        "title": "站穩",
        "cue": "足底三點貼地，骨盆水平。"
      },
      {
        "frame": 6,
        "title": "抬起",
        "cue": "另一腳微抬，支撐腳保持穩定。"
      },
      {
        "frame": 11,
        "title": "控制",
        "cue": "維持平衡、自然呼吸，到課表秒數再換側。"
      }
    ]
  },
  back: {
    "variants": {
      "unmasked": "gojo-guides/unmasked-back.webp"
    },
    "ms": 130,
    "note": "小幅抬起頭胸，不仰頭。",
    "steps": [
      {
        "frame": 0,
        "title": "俯臥",
        "cue": "骨盆貼地，頸部自然中立。"
      },
      {
        "frame": 5,
        "title": "抬胸",
        "cue": "頭胸一起小幅離地。"
      },
      {
        "frame": 8,
        "title": "維持",
        "cue": "保持頸背自然，避免腰部過伸。"
      },
      {
        "frame": 12,
        "title": "放下",
        "cue": "緩慢回到地面。"
      }
    ]
  },
  drive: {
    "variants": {
      "unmasked": "gojo-guides/unmasked-drive.webp"
    },
    "ms": 130,
    "note": "等長姿勢建立與回位；維持時間依課表。",
    "steps": [
      {
        "frame": 0,
        "title": "前後站",
        "cue": "雙手扶固定牆面，腳下防滑。"
      },
      {
        "frame": 4,
        "title": "建立推蹬",
        "cue": "身體前傾、前膝自然彎曲，腳掌穩定。"
      },
      {
        "frame": 8,
        "title": "維持",
        "cue": "雙手推牆、後腳持續施力，正常呼吸。"
      },
      {
        "frame": 13,
        "title": "回位",
        "cue": "解除張力，回到站姿，再換側。"
      }
    ]
  },
  bridge: {
    "variants": {
      "unmasked": "gojo-guides/unmasked-bridge.webp"
    },
    "ms": 130,
    "note": "單腳臀橋；一側循環示意，另一側同法。",
    "steps": [
      {
        "frame": 0,
        "title": "準備",
        "cue": "仰臥，一腳踩地，另一膝抬起。"
      },
      {
        "frame": 3,
        "title": "抬髖",
        "cue": "收臀，推地抬髖，不用腰部代償。"
      },
      {
        "frame": 6,
        "title": "頂端",
        "cue": "保持骨盆水平，頂端停一拍。"
      },
      {
        "frame": 10,
        "title": "緩降",
        "cue": "控制骨盆下降，再重複或換側。"
      }
    ]
  },
  bug: {
    "variants": {
      "unmasked": "gojo-guides/unmasked-bug.webp"
    },
    "ms": 130,
    "note": "對側手腳伸展參考；左右交替由教練確認。",
    "steps": [
      {
        "frame": 0,
        "title": "準備",
        "cue": "仰臥，髖膝抬起，雙手朝上。"
      },
      {
        "frame": 2,
        "title": "對側伸展",
        "cue": "一側手與對側腿伸遠，腰背穩定。"
      },
      {
        "frame": 7,
        "title": "回中",
        "cue": "緩慢回到起點，再換側。"
      },
      {
        "frame": 10,
        "title": "另一側",
        "cue": "維持肋骨及骨盆穩定，縮短幅度也可以。"
      }
    ]
  },
  switchRun: {
    "variants": {
      "unmasked": "gojo-guides/unmasked-switchRun.webp"
    },
    "ms": 130,
    "note": "依序示意直膝跑、小步跑、高抬腿跑。",
    "steps": [
      {
        "frame": 0,
        "title": "直膝跑",
        "cue": "從髖向前擺腿，膝自然不鎖死。"
      },
      {
        "frame": 6,
        "title": "小步跑",
        "cue": "縮短步幅、保持腳步輕快。"
      },
      {
        "frame": 10,
        "title": "高抬腿跑",
        "cue": "對側擺臂，提膝時骨盆穩定。"
      }
    ]
  },
  wall: {
    "variants": {
      "unmasked": "gojo-guides/unmasked-wall.webp"
    },
    "ms": 130,
    "note": "肩胛小幅滑動；保持手肘伸直。",
    "steps": [
      {
        "frame": 0,
        "title": "起始",
        "cue": "雙手靠牆，身體接近一直線。"
      },
      {
        "frame": 4,
        "title": "胸口靠近",
        "cue": "肩胛自然往脊柱方向靠攏，手肘不屈。"
      },
      {
        "frame": 10,
        "title": "推離",
        "cue": "推牆使肩胛向外滑動，不聳肩。"
      }
    ]
  },
  shift: {
    "variants": {
      "unmasked": "gojo-guides/unmasked-shift.webp"
    },
    "ms": 130,
    "note": "徒手小幅左右轉移，不做深側蹲。",
    "steps": [
      {
        "frame": 0,
        "title": "寬站",
        "cue": "腳掌貼地，膝微彎。"
      },
      {
        "frame": 3,
        "title": "移向一側",
        "cue": "骨盆小幅平移，保持支撐與膝腳同向。"
      },
      {
        "frame": 9,
        "title": "換側",
        "cue": "平穩通過中間轉向另一側。"
      },
      {
        "frame": 13,
        "title": "回中",
        "cue": "站穩並保持自然呼吸。"
      }
    ]
  },
  ytw: {
    "variants": {
      "unmasked": "gojo-guides/unmasked-ytw.webp"
    },
    "ms": 130,
    "note": "Y-T-W 肩胛控制參考。",
    "steps": [
      {
        "frame": 0,
        "title": "Y",
        "cue": "俯臥，雙臂向前斜上伸呈 Y。"
      },
      {
        "frame": 3,
        "title": "T",
        "cue": "雙臂往側外展，肩頸放鬆。"
      },
      {
        "frame": 11,
        "title": "W",
        "cue": "屈肘，肩胛向後下方控制。"
      },
      {
        "frame": 14,
        "title": "回位",
        "cue": "雙臂緩慢回到起點，不過度挺腰。"
      }
    ]
  },
  rotate: {
    "variants": {
      "unmasked": "gojo-guides/unmasked-rotate.webp"
    },
    "ms": 130,
    "note": "側棒式胸廓轉體，一側示意。",
    "steps": [
      {
        "frame": 0,
        "title": "支撐",
        "cue": "前臂撐地，髖抬高，維持身體直線。"
      },
      {
        "frame": 3,
        "title": "向上展開",
        "cue": "胸廓旋轉，上側手朝天花板。"
      },
      {
        "frame": 7,
        "title": "向內轉",
        "cue": "上側手隨胸廓朝身體下方，髖保持穩定。"
      },
      {
        "frame": 15,
        "title": "展開回正",
        "cue": "緩慢回到開展位置，支撐肩不下沉。"
      }
    ]
  },
};

Object.assign(window.GOJO_GUIDES, {
  "squat": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-squat.webp"
    },
    "ms": 140,
    "note": "動作幅度示意；實際槓重、護槓與深度由教練確認。"
  },
  "push": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-push.webp"
    },
    "ms": 140,
    "note": "高台伏地推示意；注意軀幹保持穩定。"
  },
  "tempo": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-tempo.webp"
    },
    "ms": 105,
    "note": "跑姿與節奏示意，不代表課表實際配速。"
  },
  "pogo": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-pogo.webp"
    },
    "ms": 140,
    "note": "低幅雙足回彈示意，落地應輕柔。"
  },
  "bulgarian": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-bulgarian.webp"
    },
    "ms": 140,
    "note": "單側示例；兩側依課表交替。"
  },
  "three": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-three.webp"
    },
    "ms": 140,
    "note": "低欄節奏示意；實際三步節拍與欄距以教練指導為準。"
  },
  "slowRdl": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-slowRdl.webp"
    },
    "ms": 260,
    "note": "約 3 秒下放的示意；實際節奏與負重由教練確認。"
  },
  "suitcase": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-suitcase.webp"
    },
    "ms": 230,
    "note": "單側靜態持重示意；動畫縮短維持時間，兩側交替。"
  }
});
Object.assign(window.GOJO_GUIDES, {
  "single": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-single.webp"
    },
    "ms": 140,
    "note": "單腳髖折疊；左右交換，骨盆保持穩定。"
  },
  "rdl": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-rdl.webp"
    },
    "ms": 140,
    "note": "槓沿腿下放，活動幅度與實際負重由教練確認。"
  },
  "jav": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-jav.webp"
    },
    "ms": 140,
    "note": "站姿出手片段，重置不代表立即取槍；投擲區須淨空。"
  },
  "bird": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-bird.webp"
    },
    "ms": 140,
    "note": "交替伸展示意；骨盆維持水平。"
  },
  "sideToss": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-sideToss.webp"
    },
    "ms": 140,
    "note": "側向旋轉出手片段；僅在教練確認的安全投擲區練習。"
  },
  "plank": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-plank.webp"
    },
    "ms": 140,
    "note": "單側示意，維持時間縮短。"
  },
  "row": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-row.webp"
    },
    "ms": 140,
    "note": "俯身角度穩定，示意負重由教練決定。"
  },
  "straight": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-straight.webp"
    },
    "ms": 105,
    "note": "直膝交替擺腿節奏示意，非實際跑速。"
  },
  "snap": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-snap.webp"
    },
    "ms": 105,
    "note": "徒手髖折疊與伸髖示意。"
  },
  "shot": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-shot.webp"
    },
    "ms": 140,
    "note": "原地推出片段，投擲區淨空，依教練指導。"
  },
  "bound": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-bound.webp"
    },
    "ms": 105,
    "note": "跨步跳節奏，距離與強度依教練指導。"
  },
  "press": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-press.webp"
    },
    "ms": 140,
    "note": "短屈膝後借力推高；使用輕槓練習。"
  },
  "chest": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-chest.webp"
    },
    "ms": 140,
    "note": "單次胸前推擲示意；重置不代表實際接球。"
  },
  "knees": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-knees.webp"
    },
    "ms": 105,
    "note": "交替高抬腿的分解示意，熟練後再加快。"
  },
  "twist": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-twist.webp"
    },
    "ms": 140,
    "note": "輕槓片對角轉體，兩側交替。"
  },
  "plate": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-plate.webp"
    },
    "ms": 140,
    "note": "寬站側弓步示意；跨出步點與負重由教練確認。"
  }
});
Object.assign(window.GOJO_GUIDES, {
  "raise": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-raise.webp"
    },
    "ms": 145,
    "note": "同步提踵示意，負重依教練指導。"
  },
  "box": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-box.webp"
    },
    "ms": 145,
    "note": "單次跳上低箱示意；站穩後走下，不跟動畫跳回地面。"
  },
  "two": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-two.webp"
    },
    "ms": 120,
    "note": "低欄跳躍節奏示意；實際兩步落點與欄距以教練指導為準。"
  },
  "dead": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-dead.webp"
    },
    "ms": 145,
    "note": "硬舉起槓與回放示意；圖中槓片不代表實際負重。"
  },
  "floor": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-floor.webp"
    },
    "ms": 145,
    "note": "地板推舉示意；安全架與保護者必須到位。"
  },
  "copen": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-copen.webp"
    },
    "ms": 145,
    "note": "短槓桿側撐示意，實際時間依課表。"
  },
  "over": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-over.webp"
    },
    "ms": 145,
    "note": "藥球前拋片段；出手區淨空，重置不是接球。"
  },
  "mini": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-mini.webp"
    },
    "ms": 120,
    "note": "低欄提腳節奏示意；圖示欄距與落點不按實際比例。"
  },
  "toe": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-toe.webp"
    },
    "ms": 145,
    "note": "腳跟留地，前腳掌抬起的分解示意。"
  }
});
Object.assign(window.GOJO_GUIDES, {
  "returnRun": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-returnRun.webp"
    },
    "ms": 140,
    "note": "單趟跑進與過線放慢示意；不代表實際配速，去回依課表安排。"
  },
  "lunge": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-lunge.webp"
    },
    "ms": 140,
    "note": "徒手側弓步單側示意；另一側依課表交換。"
  },
  "cmj": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-cmj.webp"
    },
    "ms": 140,
    "note": "低幅反向跳示意，實際高度不按圖比例。"
  },
  "front": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-front.webp"
    },
    "ms": 140,
    "note": "前架槓鈴下蹲示意；負重與深度由教練確認。"
  },
  "calf": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-calf.webp"
    },
    "ms": 220,
    "note": "扶支點提踵等長示意，實際維持時間依課表。"
  },
  "soleus": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-soleus.webp"
    },
    "ms": 220,
    "note": "屈膝提踵等長示意，動畫縮短維持時間。"
  },
  "hold": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-hold.webp"
    },
    "ms": 220,
    "note": "分腿蹲等長示意，膝不撞地，依課表換側。"
  },
  "split": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-split.webp"
    },
    "ms": 140,
    "note": "徒手單側分腿蹲，兩側交換。"
  },
  "barSplit": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-barSplit.webp"
    },
    "ms": 140,
    "note": "分腿蹲示意，實際負重、安全架與下降深度由教練確認。"
  },
  "sprint": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-sprint.webp"
    },
    "ms": 90,
    "note": "短跑姿態示意，非實際配速。"
  },
  "accel": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-accel.webp"
    },
    "ms": 90,
    "note": "漸進加速姿態示意，非實際速度。"
  },
  "cross": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-cross.webp"
    },
    "ms": 140,
    "note": "側向交叉步分解，先慢速掌握前後交叉。"
  },
  "step": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-step.webp"
    },
    "ms": 140,
    "note": "低箱登階與提膝示意，雙側交換，支撐腳全掌踩穩。"
  },
  "quick": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-quick.webp"
    },
    "ms": 90,
    "note": "小幅快速換腳示意，播放不代表實際步頻。"
  },
  "hurdle": {
    "variants": {
      "unmasked": "gojo-guides/unmasked-hurdle.webp"
    },
    "ms": 140,
    "note": "單次過欄片段示意；欄高、步點及技術由教練確認。"
  }
});

/* Additional character-era renditions, independently rendered and visually checked. */
window.GOJO_GUIDES["push"].variants["student"]="gojo-guides/student-push.webp";
window.GOJO_GUIDES["push"].variants["teacher"]="gojo-guides/teacher-push.webp";
window.GOJO_GUIDES["wall"].variants["student"]="gojo-guides/student-wall.webp";
window.GOJO_GUIDES["wall"].variants["teacher"]="gojo-guides/teacher-wall.webp";
window.GOJO_GUIDES["two"].variants["student"]="gojo-guides/student-two.webp";
window.GOJO_GUIDES["two"].variants["teacher"]="gojo-guides/teacher-two.webp";
window.GOJO_GUIDES["shift"].variants["student"]="gojo-guides/student-shift.webp";
window.GOJO_GUIDES["shift"].variants["teacher"]="gojo-guides/teacher-shift.webp";
window.GOJO_GUIDES["over"].variants["student"]="gojo-guides/student-over.webp";
window.GOJO_GUIDES["over"].variants["teacher"]="gojo-guides/teacher-over.webp";
window.GOJO_GUIDES["squat"].variants["student"]="gojo-guides/student-squat.webp";
window.GOJO_GUIDES["squat"].variants["teacher"]="gojo-guides/teacher-squat.webp";
window.GOJO_GUIDES["three"].variants["student"]="gojo-guides/student-three.webp";
window.GOJO_GUIDES["three"].variants["teacher"]="gojo-guides/teacher-three.webp";
window.GOJO_GUIDES["suitcase"].variants["student"]="gojo-guides/student-suitcase.webp";
window.GOJO_GUIDES["tempo"].variants["student"]="gojo-guides/student-tempo.webp";
window.GOJO_GUIDES["plate"].variants["student"]="gojo-guides/student-plate.webp";
window.GOJO_GUIDES["plate"].variants["teacher"]="gojo-guides/teacher-plate.webp";
window.GOJO_GUIDES["suitcase"].variants["teacher"]="gojo-guides/teacher-suitcase.webp";
window.GOJO_GUIDES["tempo"].variants["teacher"]="gojo-guides/teacher-tempo.webp";
window.GOJO_GUIDES["rotate"].variants["student"]="gojo-guides/student-rotate.webp";
window.GOJO_GUIDES["mini"].variants["student"]="gojo-guides/student-mini.webp";
window.GOJO_GUIDES["mini"].variants["teacher"]="gojo-guides/teacher-mini.webp";
window.GOJO_GUIDES["rotate"].variants["teacher"]="gojo-guides/teacher-rotate.webp";
window.GOJO_GUIDES["raise"].variants["student"]="gojo-guides/student-raise.webp";
window.GOJO_GUIDES["soleus"].variants["teacher"]="gojo-guides/teacher-soleus.webp";
window.GOJO_GUIDES["soleus"].variants["student"]="gojo-guides/student-soleus.webp";
window.GOJO_GUIDES["returnRun"].variants["student"]="gojo-guides/student-returnRun.webp";
window.GOJO_GUIDES["raise"].variants["teacher"]="gojo-guides/teacher-raise.webp";
window.GOJO_GUIDES["slowRdl"].variants["student"]="gojo-guides/student-slowRdl.webp";
window.GOJO_GUIDES["slowRdl"].variants["teacher"]="gojo-guides/teacher-slowRdl.webp";
window.GOJO_GUIDES["returnRun"].variants["teacher"]="gojo-guides/teacher-returnRun.webp";
window.GOJO_GUIDES["lunge"].variants["student"]="gojo-guides/student-lunge.webp";
window.GOJO_GUIDES["lunge"].variants["teacher"]="gojo-guides/teacher-lunge.webp";
window.GOJO_GUIDES["accel"].variants["teacher"]="gojo-guides/teacher-accel.webp";
window.GOJO_GUIDES["bridge"].variants["teacher"]="gojo-guides/teacher-bridge.webp";
window.GOJO_GUIDES["drive"].variants["student"]="gojo-guides/student-drive.webp";
window.GOJO_GUIDES["bridge"].variants["student"]="gojo-guides/student-bridge.webp";
window.GOJO_GUIDES["accel"].variants["student"]="gojo-guides/student-accel.webp";
window.GOJO_GUIDES["box"].variants["teacher"]="gojo-guides/teacher-box.webp";
window.GOJO_GUIDES["dead"].variants["student"]="gojo-guides/student-dead.webp";
window.GOJO_GUIDES["dead"].variants["teacher"]="gojo-guides/teacher-dead.webp";
window.GOJO_GUIDES["drive"].variants["teacher"]="gojo-guides/teacher-drive.webp";
window.GOJO_GUIDES["box"].variants["student"]="gojo-guides/student-box.webp";
window.GOJO_GUIDES["sprint"].variants["teacher"]="gojo-guides/teacher-sprint.webp";
window.GOJO_GUIDES["sprint"].variants["student"]="gojo-guides/student-sprint.webp";
window.GOJO_GUIDES["hurdle"].variants["teacher"]="gojo-guides/teacher-hurdle.webp";
window.GOJO_GUIDES["hurdle"].variants["student"]="gojo-guides/student-hurdle.webp";
window.GOJO_GUIDES["front"].variants["student"]="gojo-guides/student-front.webp";
window.GOJO_GUIDES["chest"].variants["student"]="gojo-guides/student-chest.webp";
window.GOJO_GUIDES["knees"].variants["student"]="gojo-guides/student-knees.webp";
window.GOJO_GUIDES["chest"].variants["teacher"]="gojo-guides/teacher-chest.webp";
window.GOJO_GUIDES["front"].variants["teacher"]="gojo-guides/teacher-front.webp";
window.GOJO_GUIDES["rdl"].variants["student"]="gojo-guides/student-rdl.webp";
window.GOJO_GUIDES["twist"].variants["student"]="gojo-guides/student-twist.webp";
window.GOJO_GUIDES["rdl"].variants["teacher"]="gojo-guides/teacher-rdl.webp";
window.GOJO_GUIDES["knees"].variants["teacher"]="gojo-guides/teacher-knees.webp";
window.GOJO_GUIDES["twist"].variants["teacher"]="gojo-guides/teacher-twist.webp";
window.GOJO_GUIDES["straight"].variants["student"]="gojo-guides/student-straight.webp";
window.GOJO_GUIDES["press"].variants["student"]="gojo-guides/student-press.webp";
window.GOJO_GUIDES["press"].variants["teacher"]="gojo-guides/teacher-press.webp";
window.GOJO_GUIDES["ytw"].variants["student"]="gojo-guides/student-ytw.webp";
window.GOJO_GUIDES["ytw"].variants["teacher"]="gojo-guides/teacher-ytw.webp";
window.GOJO_GUIDES["bird"].variants["teacher"]="gojo-guides/teacher-bird.webp";
window.GOJO_GUIDES["bird"].variants["student"]="gojo-guides/student-bird.webp";
window.GOJO_GUIDES["straight"].variants["teacher"]="gojo-guides/teacher-straight.webp";
window.GOJO_GUIDES["copen"].variants["teacher"]="gojo-guides/teacher-copen.webp";
window.GOJO_GUIDES["copen"].variants["student"]="gojo-guides/student-copen.webp";
window.GOJO_GUIDES["pogo"].variants["teacher"]="gojo-guides/teacher-pogo.webp";
window.GOJO_GUIDES["quick"].variants["student"]="gojo-guides/student-quick.webp";
window.GOJO_GUIDES["quick"].variants["teacher"]="gojo-guides/teacher-quick.webp";
window.GOJO_GUIDES["pogo"].variants["student"]="gojo-guides/student-pogo.webp";
window.GOJO_GUIDES["single"].variants["student"]="gojo-guides/student-single.webp";
window.GOJO_GUIDES["plank"].variants["student"]="gojo-guides/student-plank.webp";
window.GOJO_GUIDES["single"].variants["teacher"]="gojo-guides/teacher-single.webp";
window.GOJO_GUIDES["plank"].variants["teacher"]="gojo-guides/teacher-plank.webp";
window.GOJO_GUIDES["step"].variants["student"]="gojo-guides/student-step.webp";
window.GOJO_GUIDES["back"].variants["teacher"]="gojo-guides/teacher-back.webp";
window.GOJO_GUIDES["back"].variants["student"]="gojo-guides/student-back.webp";
window.GOJO_GUIDES["step"].variants["teacher"]="gojo-guides/teacher-step.webp";
window.GOJO_GUIDES["row"].variants["teacher"]="gojo-guides/teacher-row.webp";
window.GOJO_GUIDES["row"].variants["student"]="gojo-guides/student-row.webp";
window.GOJO_GUIDES["toe"].variants["student"]="gojo-guides/student-toe.webp";
window.GOJO_GUIDES["shot"].variants["student"]="gojo-guides/student-shot.webp";
window.GOJO_GUIDES["shot"].variants["teacher"]="gojo-guides/teacher-shot.webp";
window.GOJO_GUIDES["toe"].variants["teacher"]="gojo-guides/teacher-toe.webp";
window.GOJO_GUIDES["bug"].variants["student"]="gojo-guides/student-bug.webp";
window.GOJO_GUIDES["cmj"].variants["student"]="gojo-guides/student-cmj.webp";
window.GOJO_GUIDES["cmj"].variants["teacher"]="gojo-guides/teacher-cmj.webp";
window.GOJO_GUIDES["bug"].variants["teacher"]="gojo-guides/teacher-bug.webp";
window.GOJO_GUIDES["floor"].variants["student"]="gojo-guides/student-floor.webp";
window.GOJO_GUIDES["switchRun"].variants["teacher"]="gojo-guides/teacher-switchRun.webp";
window.GOJO_GUIDES["balance"].variants["teacher"]="gojo-guides/teacher-balance.webp";
window.GOJO_GUIDES["switchRun"].variants["student"]="gojo-guides/student-switchRun.webp";
window.GOJO_GUIDES["floor"].variants["teacher"]="gojo-guides/teacher-floor.webp";
window.GOJO_GUIDES["balance"].variants["student"]="gojo-guides/student-balance.webp";
window.GOJO_GUIDES["skip"].variants["student"]="gojo-guides/student-skip.webp";
window.GOJO_GUIDES["split"].variants["student"]="gojo-guides/student-split.webp";
window.GOJO_GUIDES["skip"].variants["teacher"]="gojo-guides/teacher-skip.webp";
window.GOJO_GUIDES["snap"].variants["student"]="gojo-guides/student-snap.webp";
window.GOJO_GUIDES["snap"].variants["teacher"]="gojo-guides/teacher-snap.webp";
window.GOJO_GUIDES["split"].variants["teacher"]="gojo-guides/teacher-split.webp";
window.GOJO_GUIDES["sideToss"].variants["student"]="gojo-guides/student-sideToss.webp";
window.GOJO_GUIDES["ankle"].variants["teacher"]="gojo-guides/teacher-ankle.webp";
window.GOJO_GUIDES["ankle"].variants["student"]="gojo-guides/student-ankle.webp";
window.GOJO_GUIDES["calf"].variants["student"]="gojo-guides/student-calf.webp";
window.GOJO_GUIDES["calf"].variants["teacher"]="gojo-guides/teacher-calf.webp";
window.GOJO_GUIDES["hip"].variants["student"]="gojo-guides/student-hip.webp";
window.GOJO_GUIDES["sideToss"].variants["teacher"]="gojo-guides/teacher-sideToss.webp";
window.GOJO_GUIDES["bound"].variants["teacher"]="gojo-guides/teacher-bound.webp";
window.GOJO_GUIDES["hip"].variants["teacher"]="gojo-guides/teacher-hip.webp";
window.GOJO_GUIDES["bound"].variants["student"]="gojo-guides/student-bound.webp";
window.GOJO_GUIDES["hold"].variants["student"]="gojo-guides/student-hold.webp";
window.GOJO_GUIDES["hold"].variants["teacher"]="gojo-guides/teacher-hold.webp";
window.GOJO_GUIDES["swing"].variants["student"]="gojo-guides/student-swing.webp";
window.GOJO_GUIDES["jav"].variants["student"]="gojo-guides/student-jav.webp";
window.GOJO_GUIDES["jav"].variants["teacher"]="gojo-guides/teacher-jav.webp";
window.GOJO_GUIDES["swing"].variants["teacher"]="gojo-guides/teacher-swing.webp";
window.GOJO_GUIDES["barSplit"].variants["student"]="gojo-guides/student-barSplit.webp";
window.GOJO_GUIDES["bulgarian"].variants["student"]="gojo-guides/student-bulgarian.webp";
window.GOJO_GUIDES["cross"].variants["student"]="gojo-guides/student-cross.webp";
window.GOJO_GUIDES["cross"].variants["teacher"]="gojo-guides/teacher-cross.webp";
window.GOJO_GUIDES["bulgarian"].variants["teacher"]="gojo-guides/teacher-bulgarian.webp";
window.GOJO_GUIDES["barSplit"].variants["teacher"]="gojo-guides/teacher-barSplit.webp";
