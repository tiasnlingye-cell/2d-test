const CHARACTERS = {
  astronaut: { name:'太空人', hp:9, speed:226, shotDelay:.28, skillDelay:5.5,
    attackName:'伴飞机射击', skillName:'过载电流', recovery:1, drone:true,
    primary:droneAttack, skill:droneSurge },
  erin: { name:'精灵公主 · 艾琳', hp:8, speed:226, shotDelay:.27, skillDelay:6,
    attackName:'叶羽飞弹', skillName:'时缝脉冲', recovery:1,
    primary:leafAttack, skill:leafPulse },
  navigator: { name:'巡航领航员', hp:8, speed:247, shotDelay:.24, skillDelay:4.8,
    attackName:'星标快射', skillName:'星轨闪移', recovery:1,
    primary:navigatorAttack, skill:navigatorStep },
  mechanic: { name:'维修工程师', hp:10, speed:213, shotDelay:.34, skillDelay:7,
    attackName:'活塞拳', skillName:'磁压屏障', recovery:1,
    primary:mechanicStrike, skill:mechanicShield }
};
