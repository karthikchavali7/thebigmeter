'use client';
import { useState } from 'react';
import styles from './ShareBar.module.css';

export default function ShareBar({ url, text, imagePath, fileName }) {
  const [copied, setCopied] = useState(false);
  const wa = `https://wa.me/?text=${encodeURIComponent(text)}`;
  const x = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;

  async function nativeShare() {
    try {
      const res = await fetch(`${imagePath}&format=story`);
      const blob = await res.blob();
      const file = new File([blob], `${fileName}.png`, { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text });
        return;
      }
      await navigator.share({ url, text });
    } catch {
      /* the person closed the share sheet */
    }
  }

  async function copy() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className={styles.bar}>
      <a className="btn whatsapp" href={wa} target="_blank" rel="noopener noreferrer">Send on WhatsApp</a>
      <button className="btn light" onClick={nativeShare} type="button">Share card…</button>
      <a className="btn light" href={`${imagePath}&format=story`} download={`${fileName}-story.png`}>Status / Story image</a>
      <a className="btn light" href={imagePath} download={`${fileName}.png`}>Post image</a>
      <a className="btn light" href={x} target="_blank" rel="noopener noreferrer">Post on X</a>
      <button className="btn light" onClick={copy} type="button">{copied ? 'Link copied ✓' : 'Copy link'}</button>
    </div>
  );
}
