//! Vector artwork in AppKit points, drawn at the window's backing scale.
use super::frame;
use objc2::{
    define_class, msg_send, rc::Retained, AllocAnyThread, MainThreadMarker, MainThreadOnly,
};
use objc2_app_kit::{NSAppearance, NSBezierPath, NSColor, NSGradient, NSView};
use objc2_foundation::{NSPoint, NSRect};

define_class!(
    #[unsafe(super(NSView))]
    #[thread_kind = MainThreadOnly]
    struct TypaBlueprint;

    impl TypaBlueprint {
        #[unsafe(method(drawRect:))]
        fn draw_rect(&self, _: NSRect) {
            let dark = NSAppearance::currentDrawingAppearance().name().to_string().contains("Dark");
            background(self.bounds(), dark);
            guides(dark);
            let fill = if dark {
                NSColor::colorWithSRGBRed_green_blue_alpha(0.11, 0.14, 0.20, 0.94)
            } else {
                NSColor::whiteColor().colorWithAlphaComponent(0.88)
            };
            fill.setFill();
            NSColor::systemBlueColor().colorWithAlphaComponent(0.75).setStroke();
            panel(super::badge_rect(), 15.0);
            NSColor::labelColor().colorWithAlphaComponent(0.30).setStroke();
            for index in 0..super::LINKS.len() {
                panel(super::card_rect(index), 13.0);
            }
        }
    }
);

pub fn canvas(mtm: MainThreadMarker) -> Retained<NSView> {
    let view: Retained<TypaBlueprint> = unsafe {
        msg_send![TypaBlueprint::alloc(mtm), initWithFrame: frame(0.0, 0.0, 640.0, 400.0)]
    };
    view.into_super()
}

fn panel(rect: NSRect, radius: f64) {
    let path = NSBezierPath::bezierPathWithRoundedRect_xRadius_yRadius(rect, radius, radius);
    path.fill();
    path.stroke();
}

fn background(bounds: NSRect, dark: bool) {
    let (top, bottom) = if dark {
        (
            NSColor::colorWithSRGBRed_green_blue_alpha(0.05, 0.10, 0.18, 1.0),
            NSColor::colorWithSRGBRed_green_blue_alpha(0.09, 0.10, 0.14, 1.0),
        )
    } else {
        (
            NSColor::colorWithSRGBRed_green_blue_alpha(0.89, 0.94, 1.0, 1.0),
            NSColor::windowBackgroundColor(),
        )
    };
    if let Some(gradient) =
        NSGradient::initWithStartingColor_endingColor(NSGradient::alloc(), &bottom, &top)
    {
        gradient.drawInRect_angle(bounds, 90.0);
    }
    let blue = NSColor::systemBlueColor();
    let grid = NSBezierPath::bezierPath();
    for x in (0..640).step_by(16) {
        line(&grid, x as f64, 0.0, x as f64, 400.0);
    }
    for y in (0..400).step_by(16) {
        line(&grid, 0.0, y as f64, 640.0, y as f64);
    }
    grid.setLineWidth(0.5);
    blue.colorWithAlphaComponent(if dark { 0.14 } else { 0.09 })
        .setStroke();
    grid.stroke();
    if let Some(fade) = NSGradient::initWithStartingColor_endingColor(
        NSGradient::alloc(),
        &bottom,
        &bottom.colorWithAlphaComponent(0.0),
    ) {
        fade.drawInRect_angle(frame(0.0, 0.0, 640.0, 265.0), 90.0);
    }
}

fn line(path: &NSBezierPath, x: f64, y: f64, end_x: f64, end_y: f64) {
    path.moveToPoint(NSPoint::new(x, y));
    path.lineToPoint(NSPoint::new(end_x, end_y));
}

fn guides(dark: bool) {
    // Align the icon and construction lines to the grid intersection at (160, 272).
    let ink = if dark {
        NSColor::systemTealColor()
    } else {
        NSColor::systemBlueColor()
    };
    ink.colorWithAlphaComponent(0.45).setStroke();
    let path = NSBezierPath::bezierPathWithOvalInRect(frame(80.0, 192.0, 160.0, 160.0));
    path.appendBezierPathWithRoundedRect_xRadius_yRadius(
        frame(92.0, 204.0, 136.0, 136.0),
        32.0,
        32.0,
    );
    line(&path, 160.0, 171.0, 160.0, 373.0);
    line(&path, 59.0, 272.0, 261.0, 272.0);
    path.setLineWidth(0.6);
    path.stroke();

    let marks = NSBezierPath::bezierPath();
    for x in [92.0, 228.0] {
        for y in [204.0, 340.0] {
            line(&marks, x - 8.0, y, x + 8.0, y);
            line(&marks, x, y - 8.0, x, y + 8.0);
        }
    }
    ink.colorWithAlphaComponent(0.68).setStroke();
    marks.stroke();
}
