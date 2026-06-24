"use client"

import * as React from "react"

import { useIsMobile } from "@/hooks/use-mobile"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"

type ResponsiveDialogContextValue = {
  isMobile: boolean
}

const ResponsiveDialogContext =
  React.createContext<ResponsiveDialogContextValue | null>(null)

function useResponsiveDialogContext() {
  const context = React.useContext(ResponsiveDialogContext)
  if (context === null) {
    throw new Error(
      "ResponsiveDialog components must be used within ResponsiveDialog"
    )
  }
  return context
}

type ResponsiveDialogProps = {
  children?: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  direction?: React.ComponentProps<typeof Drawer>["direction"]
}

function ResponsiveDialog({
  children,
  direction,
  ...props
}: ResponsiveDialogProps) {
  const isMobile = useIsMobile()

  return (
    <ResponsiveDialogContext.Provider value={{ isMobile }}>
      {isMobile ? (
        <Drawer direction={direction} {...props}>
          {children}
        </Drawer>
      ) : (
        <Dialog {...props}>{children}</Dialog>
      )}
    </ResponsiveDialogContext.Provider>
  )
}

function ResponsiveDialogTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DrawerTrigger> &
  React.ComponentProps<typeof DialogTrigger>) {
  const { isMobile } = useResponsiveDialogContext()

  if (isMobile) {
    const triggerProps = React.isValidElement(children)
      ? { asChild: true as const, ...props }
      : props

    return (
      <DrawerTrigger className={className} {...triggerProps}>
        {children}
      </DrawerTrigger>
    )
  }

  if (React.isValidElement(children)) {
    return (
      <DialogTrigger className={className} render={children} {...props} />
    )
  }

  return (
    <DialogTrigger className={className} {...props}>
      {children}
    </DialogTrigger>
  )
}

function ResponsiveDialogClose({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DrawerClose> &
  React.ComponentProps<typeof DialogClose>) {
  const { isMobile } = useResponsiveDialogContext()

  if (isMobile) {
    const closeProps = React.isValidElement(children)
      ? { asChild: true as const, ...props }
      : props

    return (
      <DrawerClose className={className} {...closeProps}>
        {children}
      </DrawerClose>
    )
  }

  if (React.isValidElement(children)) {
    return (
      <DialogClose className={className} render={children} {...props} />
    )
  }

  return (
    <DialogClose className={className} {...props}>
      {children}
    </DialogClose>
  )
}

function ResponsiveDialogContent({
  className,
  children,
  showCloseButton,
  ...props
}: React.ComponentProps<typeof DrawerContent> &
  Pick<React.ComponentProps<typeof DialogContent>, "showCloseButton">) {
  const { isMobile } = useResponsiveDialogContext()

  if (isMobile) {
    return (
      <DrawerContent className={className} {...props}>
        {children}
      </DrawerContent>
    )
  }

  return (
    <DialogContent
      className={className}
      showCloseButton={showCloseButton}
      {...props}
    >
      {children}
    </DialogContent>
  )
}

function ResponsiveDialogHeader({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DrawerHeader>) {
  const { isMobile } = useResponsiveDialogContext()
  const Header = isMobile ? DrawerHeader : DialogHeader

  return (
    <Header className={className} {...props}>
      {children}
    </Header>
  )
}

function ResponsiveDialogFooter({
  className,
  children,
  showCloseButton,
  ...props
}: React.ComponentProps<typeof DrawerFooter> &
  Pick<React.ComponentProps<typeof DialogFooter>, "showCloseButton">) {
  const { isMobile } = useResponsiveDialogContext()

  if (isMobile) {
    return (
      <DrawerFooter className={className} {...props}>
        {children}
      </DrawerFooter>
    )
  }

  return (
    <DialogFooter
      className={className}
      showCloseButton={showCloseButton}
      {...props}
    >
      {children}
    </DialogFooter>
  )
}

function ResponsiveDialogTitle({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DrawerTitle>) {
  const { isMobile } = useResponsiveDialogContext()
  const Title = isMobile ? DrawerTitle : DialogTitle

  return (
    <Title className={className} {...props}>
      {children}
    </Title>
  )
}

function ResponsiveDialogDescription({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DrawerDescription>) {
  const { isMobile } = useResponsiveDialogContext()
  const Description = isMobile ? DrawerDescription : DialogDescription

  return (
    <Description className={className} {...props}>
      {children}
    </Description>
  )
}

export {
  ResponsiveDialog,
  ResponsiveDialogTrigger,
  ResponsiveDialogClose,
  ResponsiveDialogContent,
  ResponsiveDialogHeader,
  ResponsiveDialogFooter,
  ResponsiveDialogTitle,
  ResponsiveDialogDescription,
}
