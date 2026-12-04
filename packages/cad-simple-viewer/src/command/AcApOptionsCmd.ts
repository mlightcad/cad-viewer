import { AcApContext } from '../app/AcApContext.js'
import { AcEdCommand } from '../editor/command/AcEdCommand.js'
import { AcUiOptionsDialog } from '../ui/AcUiOptionsDialog.js'

/**
 * Command that opens the Options dialog (Display, Selection, and Mouse tabs).
 *
 * Registered as the system command `options` (alias `OP`).
 *
 * Imports `AcApContext` / `AcUiOptionsDialog` via direct module paths (not the
 * `../app` barrel) to avoid a circular dependency with {@link AcApDocManager}.
 */
export class AcApOptionsCmd extends AcEdCommand {
  /** Options writes registry sysvars, not the drawing undo stack. */
  recordsUndoStack = false

  /**
   * Shows the Options dialog on the current view host (or `document.body`).
   *
   * @param context - Application context providing the view host
   */
  async execute(context: AcApContext) {
    const database = context.doc?.database
    if (!database) return
    const host = context.view?.container ?? document.body
    await AcUiOptionsDialog.open(host, database)
  }
}
