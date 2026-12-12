import { UNCLAIMED_BOARDS_WARNING, useUnclaimedLocalBoards } from "@doska/core"
import { isDesktop } from "@/lib/platform"
import { BrowserLogin } from "./browser-login"
import { currentPage } from "@/lib/current-page"
import { ProviderSignIn } from "./provider-sign-in"

interface IProps {
  onDone: () => void
  onCancel?: () => void
}

export function SyncSetup({ onDone, onCancel }: IProps) {
  const { data: unclaimedBoards } = useUnclaimedLocalBoards()

  return (
    <div className="flex flex-col gap-4">
      {unclaimedBoards && (
        <p className="text-muted-foreground">{UNCLAIMED_BOARDS_WARNING}</p>
      )}

      {isDesktop() ? (
        <BrowserLogin onDone={onDone} onCancel={onCancel} />
      ) : (
        <ProviderSignIn callbackURL={currentPage()} />
      )}
    </div>
  )
}
