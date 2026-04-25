"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Modal } from "@/components/Modal";

/**
 * 邀请家人 Modal
 *
 * - 展示一段假但格式真实的邀请链接
 * - "复制"按钮真能复制到剪贴板
 * - 复制成功后按钮变为"已复制"并2秒后还原
 */
export function InviteModal({ onClose }: { onClose: () => void }) {
  const [copied, setCopied] = useState(false);

  // 生成一个假的随机 token（每次打开都不同，演示用）
  const [token] = useState(() =>
    Math.random().toString(36).slice(2, 10)
  );
  const link = `https://medguard.app/invite/${token}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // 降级：选中文本（极少触发）
      const range = document.createRange();
      const sel = window.getSelection();
      const el = document.getElementById("invite-link-text");
      if (el && sel) {
        range.selectNodeContents(el);
        sel.removeAllRanges();
        sel.addRange(range);
      }
    }
  };

  return (
    <Modal
      title="邀请家人加入守护"
      subtitle="家人收到链接后,将看到您的用药进度,但看不到具体处方"
      onClose={onClose}
      maxWidth={520}
    >
      <div className="flex flex-col gap-5">
        {/* 链接展示 */}
        <div>
          <div className="t-micro text-text-3" style={{ marginBottom: "8px" }}>
            INVITE LINK · 有效期 7 天
          </div>
          <div
            className="flex items-center justify-between gap-3"
            style={{
              border: "1px solid var(--border)",
              padding: "14px 16px",
              background: "var(--bg-2)"
            }}
          >
            <code
              id="invite-link-text"
              className="numeric"
              style={{
                fontSize: "13px",
                color: "var(--text-1)",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                flex: 1
              }}
            >
              {link}
            </code>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 transition-colors"
              style={{
                border: "1px solid var(--border)",
                padding: "8px 12px",
                background: copied ? "var(--sage)" : "var(--bg)",
                color: copied ? "#fff" : "var(--text-1)",
                fontSize: "12px",
                whiteSpace: "nowrap"
              }}
              aria-label="复制链接"
            >
              {copied ? (
                <>
                  <Check size={12} strokeWidth={2} />
                  已复制
                </>
              ) : (
                <>
                  <Copy size={12} strokeWidth={1.5} />
                  复制
                </>
              )}
            </button>
          </div>
        </div>

        {/* 说明 */}
        <div
          style={{
            padding: "14px 16px",
            borderLeft: "2px solid var(--sage)",
            background: "var(--sage-bg)"
          }}
        >
          <div
            className="t-micro"
            style={{ color: "var(--sage)", marginBottom: "6px" }}
          >
            FAMILY CAN SEE
          </div>
          <ul className="t-aux text-text-2" style={{ lineHeight: 1.8 }}>
            <li>· 您今天是否按时服药</li>
            <li>· 库存是否充足</li>
            <li>· 漏服风险与温柔提醒</li>
          </ul>
          <div
            className="t-micro"
            style={{
              color: "var(--text-3)",
              marginTop: "12px",
              marginBottom: "6px"
            }}
          >
            FAMILY CANNOT SEE
          </div>
          <ul className="t-aux text-text-3" style={{ lineHeight: 1.8 }}>
            <li>· 具体药品名称和剂量</li>
            <li>· 医生姓名和处方内容</li>
            <li>· 与医生的沟通记录</li>
          </ul>
        </div>

        {/* 关闭按钮 */}
        <button onClick={onClose} className="btn btn-outline">
          完成
        </button>
      </div>
    </Modal>
  );
}
