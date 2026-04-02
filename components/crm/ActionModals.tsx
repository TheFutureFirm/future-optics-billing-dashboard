"use client";

import React from "react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/button";

interface ActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  customerName: string;
  children: React.ReactNode;
  onConfirm?: () => void;
}

export function ActionModal({
  isOpen,
  onClose,
  title,
  customerName,
  children,
  onConfirm,
}: ActionModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <div className="space-y-6">
        <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10">
          <p className="text-xs text-foreground/60 uppercase tracking-wide font-medium mb-1">
            Customer
          </p>
          <p className="text-sm font-medium text-foreground">{customerName}</p>
        </div>

        <div className="space-y-4">{children}</div>

        <div className="flex gap-3 pt-2">
          <Button
            variant="outline"
            onClick={onClose}
            className="flex-1 rounded-xl uppercase tracking-wide text-[12px] font-medium h-11"
          >
            Cancel
          </Button>
          <Button
            onClick={onConfirm || onClose}
            className="flex-1 rounded-xl bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20 uppercase tracking-wide text-[12px] font-medium h-11"
          >
            Confirm
          </Button>
        </div>
      </div>
    </Modal>
  );
}
