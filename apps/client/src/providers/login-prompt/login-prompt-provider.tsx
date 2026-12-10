import { LoginPromptContext } from "./login-prompt-context"

export function LoginPromptProvider({children}: {children: React.ReactNode}) {
  return <LoginPromptContext.Provider value={() => location.reload()}>{children}</LoginPromptContext.Provider>
}
