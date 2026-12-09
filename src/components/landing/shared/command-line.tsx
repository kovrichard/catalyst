import { Fragment } from "react";
import { mono } from "@/components/landing/content/fonts";
import { cn } from "@/lib/utils";
import { CopyButton } from "./copy-button";

const LONGEST_UNBROKEN_WORD = 24;

function WrapBetweenWords({ text }: { text: string }) {
  return text.split(" ").map((word, index) => (
    <Fragment key={word}>
      {index > 0 ? " " : null}
      <span
        className={
          word.length > LONGEST_UNBROKEN_WORD ? "break-all" : "whitespace-nowrap"
        }
      >
        {word}
      </span>
    </Fragment>
  ));
}

const CHAIN = " && ";

function WrapBetweenSteps({ command }: { command: string }) {
  return command.split(CHAIN).map((step, index) => (
    <Fragment key={step}>
      {index > 0 ? " " : null}
      <span className="inline-block">
        <WrapBetweenWords text={index > 0 ? `&& ${step}` : step} />
      </span>
    </Fragment>
  ));
}

export function CommandLine({
  command,
  copyable = false,
}: {
  command: string;
  copyable?: boolean;
}) {
  return (
    <div
      className={cn(
        mono.className,
        "flex min-h-12 w-fit max-w-full shrink-0 items-center gap-4 rounded-xl border bg-background/70 py-2 text-left text-foreground text-sm",
        copyable ? "pr-4 pl-4 md:pr-2" : "px-4"
      )}
    >
      <span className="self-start text-muted-foreground leading-5">$</span>
      <span className="min-w-0 leading-5">
        <WrapBetweenSteps command={command} />
      </span>
      {copyable ? <CopyButton text={command} /> : null}
    </div>
  );
}
