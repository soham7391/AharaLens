// swift-tools-version: 5.9
import PackageDescription
let package = Package(name: "LabelCamera", platforms: [.iOS(.v15)],
    products: [.library(name: "LabelCamera", targets: ["LabelCamera"])],
    targets: [.target(name: "LabelCamera")])
