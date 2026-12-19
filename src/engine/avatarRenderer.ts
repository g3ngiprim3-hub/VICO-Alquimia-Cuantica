import type { AvatarId, AvatarPowerId, ReactorSeverity, TechAge } from '../types/game';
import { getAvatarById } from '../data/avatars';

export interface DrawCharacterOptions {
  x: number;
  y: number;
  scale?: number;
  facing: 1 | -1;
  lean: number;
  walkPhase: number;
  speed: number;
  tSec: number;
  avatarId: AvatarId;
  power?: AvatarPowerId | null;
  severity: ReactorSeverity;
  age?: TechAge;
  label: string;
  isDark: boolean;
  isRemotePartner?: boolean;
  powerBurstTimer?: number;
}

export function drawArticulatedAvatar(
  ctx: CanvasRenderingContext2D,
  opts: DrawCharacterOptions,
): void {
  const {
    x: kx,
    y: ky,
    scale = 1,
    facing,
    lean,
    walkPhase: phase,
    speed,
    tSec,
    avatarId,
    power = null,
    severity: sev,
    age = 1,
    label,
    isDark,
    isRemotePartner = false,
    powerBurstTimer = 0,
  } = opts;

  const profile = getAvatarById(avatarId);
  const moving = speed > 0.02;
  const legSwing = moving ? Math.sin(phase) * 0.62 : 0;
  const armSwing = moving ? Math.sin(phase + Math.PI) * 0.55 : 0;
  const bob = moving ? Math.abs(Math.cos(phase)) * 3.5 : Math.sin(tSec * 2.6) * 1.2;
  const accent = sev === 'critical' ? '#ef4444' : profile.accentColor;

  ctx.save();
  ctx.translate(kx, ky);
  ctx.scale(scale, scale);

  // 1. Dynamic cast shadow
  ctx.fillStyle = isRemotePartner ? 'rgba(16, 185, 129, 0.28)' : 'rgba(2, 6, 23, 0.48)';
  ctx.beginPath();
  ctx.ellipse(0, 5, 19, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  if (isRemotePartner) {
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, 5, 22, 8.2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 2. Hidden Avatar Power Ground/Body Auras
  if (power === 'cryo_aegis') {
    ctx.save();
    ctx.translate(0, -34);
    ctx.rotate(tSec * 0.8);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6;
      const px = Math.cos(a) * 32;
      const py = Math.sin(a) * 38;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.12)';
    ctx.fill();
    ctx.restore();
  } else if (power === 'quantum_overdrive') {
    const aura = ctx.createRadialGradient(0, -34, 8, 0, -34, 44);
    aura.addColorStop(0, 'rgba(250, 204, 21, 0.38)');
    aura.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -34, 44, 0, Math.PI * 2);
    ctx.fill();
  } else if (power === 'magnet_pulse') {
    const sonarR = 16 + ((tSec * 42) % 38);
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, 2, sonarR, sonarR * 0.38, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (powerBurstTimer > 0) {
    const pGlow = ctx.createRadialGradient(0, -35, 6, 0, -35, 58);
    pGlow.addColorStop(0, `rgba(250, 204, 21, ${(powerBurstTimer * 0.35).toFixed(2)})`);
    pGlow.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = pGlow;
    ctx.beginPath();
    ctx.arc(0, -35, 58, 0, Math.PI * 2);
    ctx.fill();
  }

  const drawLeg = (hipX: number, hipY: number, angle: number, isFront: boolean) => {
    ctx.save();
    ctx.translate(hipX, hipY);
    ctx.rotate(angle);
    ctx.fillStyle = isFront ? profile.suitSecondary : profile.suitPrimary;
    ctx.strokeStyle = isFront ? '#64748b' : '#334155';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-4.5, 0, 9, 13, 3);
    ctx.fill();
    ctx.stroke();

    const kneeBend = Math.max(0, -angle * 0.65);
    ctx.translate(0, 12);
    ctx.rotate(kneeBend);

    ctx.fillStyle = isFront ? profile.visorColor : '#0e7490';
    ctx.beginPath();
    ctx.arc(2.5, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isFront ? '#475569' : '#1e293b';
    ctx.beginPath();
    ctx.roundRect(-4, 0, 8, 12, 2.5);
    ctx.fill();

    ctx.fillStyle = isFront ? '#0f172a' : '#020617';
    ctx.strokeStyle = power === 'chrono_boots' ? '#c084fc' : profile.accentColor;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(-4.5, 10, 12, 6, 2.5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  const drawArm = (shX: number, shY: number, angle: number, isFront: boolean) => {
    ctx.save();
    ctx.translate(shX, shY);
    ctx.rotate(angle);
    ctx.fillStyle = isFront ? profile.suitSecondary : profile.suitPrimary;
    ctx.beginPath();
    ctx.roundRect(-3.5, 0, 7, 11, 3);
    ctx.fill();

    ctx.translate(0, 10);
    ctx.rotate(-0.28);
    ctx.fillStyle = isFront ? '#334155' : '#1e293b';
    ctx.strokeStyle = isFront ? profile.accentColor : '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(-3.5, 0, 7.5, 11, 2.5);
    ctx.fill();
    ctx.stroke();

    if (isFront) {
      ctx.fillStyle = profile.visorColor;
      ctx.fillRect(0.5, 4, 3.2, 4);
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(0, 12, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  ctx.save();
  ctx.translate(0, -bob);
  ctx.rotate(lean);
  ctx.scale(facing, 1);

  // Volumetric helmet flashlight cone
  const coneGrad = ctx.createLinearGradient(8, -56, 86, -42);
  coneGrad.addColorStop(0, `${profile.visorColor}40`);
  coneGrad.addColorStop(1, 'rgba(103, 232, 249, 0)');
  ctx.fillStyle = coneGrad;
  ctx.beginPath();
  ctx.moveTo(8, -56);
  ctx.lineTo(88, -74);
  ctx.lineTo(88, -28);
  ctx.closePath();
  ctx.fill();

  if (power === 'chrono_boots' || profile.crestStyle === 'solar') {
    ctx.fillStyle =
      profile.crestStyle === 'solar' ? 'rgba(251, 191, 36, 0.45)' : 'rgba(192, 132, 252, 0.55)';
    ctx.beginPath();
    ctx.moveTo(-10, -44);
    ctx.lineTo(-32 - Math.sin(tSec * 16) * 4, -56);
    ctx.lineTo(-22, -36);
    ctx.closePath();
    ctx.fill();
  }

  drawArm(-4, -44, -armSwing, false);
  drawLeg(-3, -24, -legSwing, false);

  // Backpack / Jetpack / Cryo unit
  ctx.fillStyle = profile.suitPrimary;
  ctx.strokeStyle = profile.accentColor;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(-16, -48, profile.crestStyle === 'cryo' ? 10 : 8, 20, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = profile.visorColor;
  ctx.fillRect(-13, -43, 3, 7);

  // Torso Chestplate
  const torsoGrad = ctx.createLinearGradient(-10, -48, 11, -22);
  torsoGrad.addColorStop(0, profile.suitSecondary);
  torsoGrad.addColorStop(0.5, profile.suitPrimary);
  torsoGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = torsoGrad;
  ctx.strokeStyle = power === 'quantum_overdrive' ? '#facc15' : profile.accentColor;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-10, -47);
  ctx.lineTo(10, -47);
  ctx.lineTo(8, -23);
  ctx.lineTo(-8, -23);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tactical belt
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-8.5, -27, 17, 4.5);
  ctx.fillStyle = profile.accentColor;
  ctx.fillRect(0, -27, 4, 4.5);

  // Chest Core
  ctx.fillStyle = power === 'quantum_overdrive' ? '#fde047' : accent;
  ctx.beginPath();
  ctx.arc(3, -38, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(3, -38, 1.8, 0, Math.PI * 2);
  ctx.fill();

  drawLeg(3, -24, legSwing, true);

  // 3D Helmet + Character-Specific Crest
  const helmGrad = ctx.createRadialGradient(-2, -62, 2, 0, -58, 14);
  helmGrad.addColorStop(0, profile.suitSecondary);
  helmGrad.addColorStop(0.58, profile.suitPrimary);
  helmGrad.addColorStop(1, '#020617');
  ctx.fillStyle = helmGrad;
  ctx.strokeStyle = profile.accentColor;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, -58, 12.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (profile.crestStyle === 'scanner') {
    // Lyra botanical visor dish on side
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(-5, -67, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (profile.crestStyle === 'solar') {
    // Nova crown fin
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(-4, -70);
    ctx.lineTo(4, -75);
    ctx.lineTo(7, -68);
    ctx.closePath();
    ctx.fill();
  } else {
    // Antenna / Comms mast
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-7, -66);
    ctx.lineTo(-9, -75);
    ctx.stroke();
    ctx.fillStyle = sev === 'critical' ? '#ef4444' : profile.visorColor;
    ctx.beginPath();
    ctx.arc(-9, -75, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Visor
  ctx.fillStyle = '#020617';
  ctx.strokeStyle = profile.accentColor;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.roundRect(1, -63, 11.5, 8.5, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = profile.visorColor;
  ctx.beginPath();
  ctx.roundRect(4, -60.5, 6.5, 3.2, 1.5);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(3, -61.5);
  ctx.lineTo(8, -61.5);
  ctx.stroke();

  // Shoulder Pauldron (wider for Soren-X)
  ctx.fillStyle = profile.suitSecondary;
  ctx.strokeStyle = profile.accentColor;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(-6, -49, profile.crestStyle === 'heavy' ? 13 : 10, profile.crestStyle === 'heavy' ? 9 : 7, 3);
  ctx.fill();
  ctx.stroke();
  drawArm(-1, -43, armSwing, true);

  ctx.restore();

  // Nameplate
  ctx.font = 'bold 9px JetBrains Mono, monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = isRemotePartner
    ? '#6ee7b7'
    : isDark
      ? 'rgba(186, 230, 253, 0.94)'
      : 'rgba(15, 23, 42, 0.88)';
  ctx.fillText(age > 1 ? `${label} [ERA ${age}]` : label, 0, -83);

  ctx.restore();
}
