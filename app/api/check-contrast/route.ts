import { NextResponse } from 'next/server';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';
import fs from 'fs';

function parseRgb(rgbStr: string) {
  const match = rgbStr.match(/\d+/g);
  if (!match) return { r: 255, g: 255, b: 255 };
  return { r: parseInt(match[0]), g: parseInt(match[1]), b: parseInt(match[2]) };
}

function getLuminance(r: number, g: number, b: number) {
  const rs = r / 255, gs = g / 255, bs = b / 255;
  const t = (val: number) => val <= 0.04045 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4);
  return 0.2126 * t(rs) + 0.7152 * t(gs) + 0.0722 * t(bs);
}

function getContrastRatio(line1: number, line2: number) {
  return (Math.max(line1, line2) + 0.05) / (Math.min(line1, line2) + 0.05);
}

function rgbToHsl(r: number, g: number, b: number) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return { h: h * 360, s: s * 100, l: l * 100 };
}

function hslToRgbString(h: number, s: number, l: number) {
  s /= 100; l /= 100;
  let c = (1 - Math.abs(2 * l - 1)) * s;
  let x = c * (1 - Math.abs((h / 60) % 2 - 1));
  let m = l - c / 2;
  let r = 0, g = 0, b = 0;

  if (0 <= h && h < 60) { r = c; g = x; b = 0; }
  else if (60 <= h && h < 120) { r = x; g = c; b = 0; }
  else if (120 <= h && h < 180) { r = 0; g = c; b = x; }
  else if (180 <= h && h < 240) { r = 0; g = x; b = c; }
  else if (240 <= h && h < 300) { r = x; g = 0; b = c; }
  else if (300 <= h && h < 360) { r = c; g = 0; b = x; }

  return `rgb(${Math.round((r + m) * 255)}, ${Math.round((g + m) * 255)}, ${Math.round((b + m) * 255)})`;
}

function findRecommendedColor(textRgb: string, bgRgb: string, targetRatio: number) {
  const text = parseRgb(textRgb);
  const bg = parseRgb(bgRgb);
  const bgLume = getLuminance(bg.r, bg.g, bg.b);
  
  const hsl = rgbToHsl(text.r, text.g, text.b);
  const direction = bgLume > 0.5 ? -1.5 : 1.5; 
  let currentL = hsl.l;

  for (let i = 0; i < 60; i++) {
    currentL += direction;
    if (currentL < 0 || currentL > 100) break;
    const testRgbStr = hslToRgbString(hsl.h, hsl.s, currentL);
    const testRgb = parseRgb(testRgbStr);
    const testLume = getLuminance(testRgb.r, testRgb.g, testRgb.b);
    if (getContrastRatio(testLume, bgLume) >= targetRatio) {
      return testRgbStr;
    }
  }
  return bgLume > 0.5 ? 'rgb(0, 0, 0)' : 'rgb(255, 255, 255)';
}

export async function POST(req: Request) {
  let browser;
  try {
    const { url } = await req.json();
    if (!url) return NextResponse.json({ error: 'URL을 입력해주세요.' }, { status: 400 });

    let executablePath = '';
    
    if (process.env.NODE_ENV === 'development') {
      const userProfile = process.env.USERPROFILE || '';
      const localPaths = [
        'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
        'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
        `${userProfile}\\AppData\\Local\\Google\\Chrome\\Application\\chrome.exe`,
        'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
        `${userProfile}\\AppData\\Local\\Microsoft\\Edge\\Application\\msedge.exe`
      ];
      executablePath = localPaths.find(p => fs.existsSync(p)) || '';
    } else {
      executablePath = await chromium.executablePath();
    }

    browser = await puppeteer.launch({
      args: process.env.NODE_ENV === 'development' ? [] : chromium.args,
      defaultViewport: process.env.NODE_ENV === 'development' ? null : chromium.defaultViewport,
      executablePath: executablePath,
      headless: true,
    });
    
    const page = await browser.newPage();
    // 💡 [개선 1] 가장 쾌적하고 꽉 찬 데스크톱 가로 화면 규격(1440x900)으로 뷰포트를 단 한 번만 선언합니다.
    const viewWidth = 1440;
    await page.setViewport({ width: viewWidth, height: 900 });
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });

    await new Promise(resolve => setTimeout(resolve, 2000));

    // 혹시 모를 가로 터짐 잔여 현상 방지용 최소한의 가이드 주입
    await page.evaluate(() => {
      document.documentElement.style.setProperty('overflow-x', 'hidden', 'important');
      document.body.style.setProperty('overflow-x', 'hidden', 'important');
    });

    // 💡 [개선 2] 창 크기를 중간에 바꾸지 않고, 퍼피티어의 순정 fullPage 기능을 사용하여 원본 비율 그대로 스냅 촬영합니다.
    const screenshot = await page.screenshot({ encoding: 'base64', type: 'png', fullPage: true });

    // 최종 사이트의 세로 실측 길이만 깔끔하게 측정
    const fullHeight = await page.evaluate(() => {
      return Math.max(document.documentElement.scrollHeight, document.body.scrollHeight, 900);
    });

    // 순정 1440px 해상도 기준 100% 일치 좌표 연산
    const analysisResults = await page.evaluate((width, height) => {
      const tags = ['h1', 'h2', 'h3', 'p', 'a', 'button'];
      const data: any[] = [];

      const getActualBgColor = (el: HTMLElement | null): string => {
        while (el) {
          const bg = window.getComputedStyle(el).backgroundColor;
          if (bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') return bg;
          el = el.parentElement;
        }
        return 'rgb(255, 255, 255)';
      };

      tags.forEach(tag => {
        const elements = document.querySelectorAll(tag);
        elements.forEach(el => {
          const text = el.textContent?.trim() || '';
          const clientRect = el.getBoundingClientRect();
          
          // 💡 [개선 3] 화면 가로 범위(0 ~ 1440px) 안에 정상적으로 노출되고 있는 요소만 정확하게 타겟팅합니다.
          if (
            text.length > 2 && 
            text.length < 60 && 
            clientRect.width > 0 && 
            clientRect.height > 0 &&
            clientRect.left >= 0 && 
            clientRect.left < width
          ) {
            const style = window.getComputedStyle(el);

            // 순정 상태의 스크롤 절대 top 위치를 정밀 추적합니다.
            const absoluteLeft = clientRect.left + window.scrollX;
            const absoluteTop = clientRect.top + window.scrollY;

            data.push({
              tag: tag.toUpperCase(),
              text: text,
              color: style.color,
              bgColor: getActualBgColor(el as HTMLElement),
              fontSize: style.fontSize,
              fontWeight: style.fontWeight,
              rect: {
                x: absoluteLeft / width,
                y: absoluteTop / height,
                width: clientRect.width / width,
                height: clientRect.height / height
              }
            });
          }
        });
      });
      return data.slice(0, 20);
    }, viewWidth, fullHeight);

    await browser.close();

    const report = analysisResults.map(item => {
      const txt = parseRgb(item.color);
      const bg = parseRgb(item.bgColor);
      
      const l1 = getLuminance(txt.r, txt.g, txt.b);
      const l2 = getLuminance(bg.r, bg.g, bg.b);
      const ratio = getContrastRatio(l1, l2);
      
      const fontSizePx = parseFloat(item.fontSize);
      const isBold = item.fontWeight === 'bold' || parseInt(item.fontWeight) >= 700;
      const isLargeText = fontSizePx >= 24 || (fontSizePx >= 18.66 && isBold);

      const aaTarget = isLargeText ? 3.0 : 4.5;
      const aaaTarget = isLargeText ? 4.5 : 7.0;

      const isPassAA = ratio >= aaTarget;
      const isPassAAA = ratio >= aaaTarget;

      const recommendation = !isPassAA 
        ? findRecommendedColor(item.color, item.bgColor, aaTarget)
        : (!isPassAAA ? findRecommendedColor(item.color, item.bgColor, aaaTarget) : null);

      return {
        ...item,
        ratio: parseFloat(ratio.toFixed(2)),
        isLargeText,
        isPassAA,
        isPassAAA,
        recommendation
      };
    });

    return NextResponse.json({ 
      success: true, 
      data: report, 
      screenshot: `data:image/png;base64,${screenshot}` 
    });

  } catch (error: any) {
    if (browser) await browser.close();
    return NextResponse.json({ error: error.message || '분석 중 오류 발생' }, { status: 500 });
  }
}