//! App identity and project links inside the shared Preferences window.
mod blueprint;

use super::macos::PreferencesController;
use objc2::{rc::Retained, sel, AllocAnyThread, MainThreadOnly};
use objc2_app_kit::{
    NSButton, NSCellImagePosition, NSColor, NSFont, NSImage, NSImageScaling, NSImageView,
    NSTextField, NSView,
};
use objc2_foundation::{NSData, NSPoint, NSRect, NSSize, NSString};

pub const RELEASES: &str = "https://github.com/tahsinature/typa/releases/latest";
const LINKS: [(&str, &str, &str); 3] = [
    ("Release Notes", "doc.text", RELEASES),
    (
        "GitHub",
        "chevron.left.forwardslash.chevron.right",
        "https://github.com/tahsinature/typa",
    ),
    (
        "Report an Issue",
        "bubble.left",
        "https://github.com/tahsinature/typa/issues/new",
    ),
];

pub fn link_url(tag: isize) -> Option<&'static str> {
    LINKS.get(tag as usize).map(|link| link.2)
}

fn frame(x: f64, y: f64, width: f64, height: f64) -> NSRect {
    NSRect::new(NSPoint::new(x, y), NSSize::new(width, height))
}

pub fn pane(controller: &PreferencesController, version: &str) -> Retained<NSView> {
    let mtm = controller.mtm();
    let view = blueprint::canvas(mtm);
    let icon =
        NSImageView::initWithFrame(NSImageView::alloc(mtm), frame(88.0, 200.0, 144.0, 144.0));
    let image = NSImage::initWithData(
        NSImage::alloc(),
        &NSData::with_bytes(include_bytes!("../../icons/icon.png")),
    );
    icon.setImage(image.as_deref());
    icon.setImageScaling(NSImageScaling::ScaleProportionallyUpOrDown);
    view.addSubview(&icon);

    let name = NSTextField::labelWithString(&NSString::from_str("Typa"), mtm);
    name.setFrame(frame(266.0, 268.0, 120.0, 54.0));
    name.setFont(Some(&NSFont::boldSystemFontOfSize(41.0)));
    view.addSubview(&name);

    // The controller outlives the buttons and both actions accept NSButton senders.
    let copy = unsafe {
        NSButton::buttonWithTitle_target_action(
            &NSString::from_str(&format!("v{version}")),
            Some(controller),
            Some(sel!(copyVersion:)),
            mtm,
        )
    };
    copy.setBordered(false);
    copy.setImagePosition(NSCellImagePosition::ImageRight);
    copy.setImage(
        NSImage::imageWithSystemSymbolName_accessibilityDescription(
            &NSString::from_str("doc.on.doc"),
            None,
        )
        .as_deref(),
    );
    copy.setFont(Some(&NSFont::monospacedSystemFontOfSize_weight(14.0, 0.0)));
    copy.setContentTintColor(Some(&NSColor::labelColor()));
    copy.setToolTip(Some(&NSString::from_str("Copy version number")));
    copy.setImageHugsTitle(true);
    copy.setFrame(badge_rect());
    view.addSubview(&copy);

    let description = NSTextField::labelWithString(
        &NSString::from_str("Tools for calculations, text, and data."),
        mtm,
    );
    description.setFrame(frame(267.0, 236.0, 355.0, 25.0));
    description.setFont(Some(&NSFont::systemFontOfSize(16.0)));
    view.addSubview(&description);
    add_links(&view, controller);
    view
}

fn symbol(view: &NSView, name: &str, rect: NSRect, color: &NSColor) {
    let image = NSImage::imageWithSystemSymbolName_accessibilityDescription(
        &NSString::from_str(name),
        None,
    );
    let icon = NSImageView::initWithFrame(NSImageView::alloc(view.mtm()), rect);
    icon.setImage(image.as_deref());
    icon.setImageScaling(NSImageScaling::ScaleProportionallyUpOrDown);
    icon.setContentTintColor(Some(color));
    view.addSubview(&icon);
}

fn badge_rect() -> NSRect {
    frame(383.0, 282.0, 120.0, 30.0)
}

fn card_rect(index: usize) -> NSRect {
    frame(32.0 + index as f64 * 197.0, 40.0, 182.0, 103.0)
}

fn add_links(view: &NSView, controller: &PreferencesController) {
    let mtm = controller.mtm();
    let colors = [
        NSColor::systemGreenColor(),
        NSColor::labelColor(),
        NSColor::systemOrangeColor(),
    ];
    for (index, (title, icon, url)) in LINKS.iter().enumerate() {
        let rect = card_rect(index);
        let x = rect.origin.x;
        symbol(
            view,
            icon,
            frame(x + 18.0, 94.0, 30.0, 30.0),
            &colors[index],
        );
        symbol(
            view,
            "arrow.up.right",
            frame(x + 149.0, 111.0, 15.0, 15.0),
            &NSColor::secondaryLabelColor(),
        );
        let label = NSTextField::labelWithString(&NSString::from_str(title), mtm);
        label.setFrame(frame(x + 16.0, 57.0, 156.0, 23.0));
        label.setFont(Some(&NSFont::boldSystemFontOfSize(17.0)));
        view.addSubview(&label);

        // Keep the full tile clickable and expose its title to VoiceOver.
        let button = unsafe {
            NSButton::buttonWithTitle_target_action(
                &NSString::from_str(title),
                Some(controller),
                Some(sel!(openAboutLink:)),
                mtm,
            )
        };
        button.setTag(index as isize);
        button.setFrame(rect);
        button.setTransparent(true);
        button.setToolTip(Some(&NSString::from_str(url)));
        view.addSubview(&button);
    }
}
