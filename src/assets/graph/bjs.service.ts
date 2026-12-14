import { Injectable } from '@angular/core';
import { Nullable } from '@babylonjs/core';
import { Router } from '@angular/router';

import { Color3, DynamicTexture, MeshBuilder, StandardMaterial, Vector3, Scene, Quaternion, Color4, Mesh, LinesMesh, Space, Axis } from '@babylonjs/core';


@Injectable({
  providedIn: 'root'
})
export class BjsService {

  constructor(
    private router: Router
  ) { }

  /**
   ** create a plane for the text
   * @param text
   * @param textColor
   * @param textSize
   * @param fontType
   * @param fontSize
   * @param scene
   * @returns
   * https://doc.babylonjs.com/features/featuresDeepDive/materials/using/dynamicTexture/#text-and-area-matching
   * https://playground.babylonjs.com/#TMHF80#1
   */
  private fitTextToPlane(text: string, textColor: string, textSize: number, fontType: string, fontSize: number, scene: Scene): Mesh {

    const planeWidth = textSize;
    const planeHeight = textSize;
    const plane = MeshBuilder.CreatePlane('TextPlane', { width: planeWidth, height: planeHeight, sideOrientation: Mesh.DOUBLESIDE, updatable: true }, scene);

    //Set font type
    // const fontType = "Arial";
    //Set width and height for dynamic texture using same multiplier
    const DTWidth = planeWidth * 60;
    const DTHeight = planeHeight * 60;
    // const DTWidth = fontSize * 3;//textSize * 500;
    // const DTHeight = fontSize * 3; //textSize * 500;
    const dynamicTexture = new DynamicTexture('DynamicTexture', { width: DTWidth, height: DTHeight }, scene);

    //Check width of text for given font type at any size of font
    const ctx = dynamicTexture.getContext();
    // const fontSize = 36; //any value will work
    ctx.font = fontSize + "px " + fontType;
    const textWidth = ctx.measureText(text).width;

    // console.log(`Debug BjsService makeTextPlane2() textWidth=`, textWidth);
    //Calculate ratio of text width to fontSize of font used
    const ratio = textWidth / fontSize;
    //set font to be actually used to write text on dynamic texture
    const font_size = Math.floor(DTWidth / (ratio * 1.8)); //2.5 fontSize of multiplier (1) can be adjusted, increase for smaller text
    // console.log(`Debug BjsService makeTextPlane2() font_size=`, font_size);

    const font = "bold " + font_size + "px " + fontType;
    // const font = font_size + "px " + fontType;

    // const font = "bold " + "36px Arial";
    dynamicTexture.hasAlpha = true;
    // dynamicTexture.drawText(text, 30, 60, font, textColor, 'transparent', true, true);
    dynamicTexture.drawText(text, null, null, font, textColor, 'transparent', true, true);
    // plane.rotate(new Vector3(0, 1, 0), Math.PI/2);
    const material = new StandardMaterial('TextPlaneMaterial', scene);
    material.backFaceCulling = false;
    material.diffuseColor = new Color3(1.0, 1.0, 1.0);
    material.emissiveColor = new Color3(1.0, 1.0, 1.0);
    material.alpha = 1.0;
    material.diffuseTexture = dynamicTexture;
    plane.material = material;

    return plane;
  };

  /**
   * Fit an Area to Text
   *https://doc.babylonjs.com/features/featuresDeepDive/materials/using/dynamicTexture/#fit-an-area-to-text
   *https://playground.babylonjs.com/#TMHF80
   * @param text
   * @param textColor
   * @param textSize
   * @param fontType
   * @param fontSize
   * @param scene
   */
  private fitPlaneToText(text: string, textColor: string, textSize: number, fontType: string, fontSize: number, scene: Scene): Mesh {
    // set font
    const font = "bold " + fontSize + "px " + fontType;
    // set height for plane
    const planeHeight = 3;
    // set height for dynamic texture
    const DTHeight = 1.5 * fontSize;
    // calculate ratio
    const ratio = planeHeight / DTHeight;

    const tmpDT = new DynamicTexture('DynamicTexture', 64, scene);
    const tmpCtx = tmpDT.getContext();
    tmpCtx.font = font;

    const DTWidth = tmpCtx.measureText(text).width + 8;

    //Calculate width the plane has to be
    const planeWidth = DTWidth * ratio;

    //Create dynamic texture and write the text
    const dynamicTexture = new DynamicTexture("DynamicTexture", { width: DTWidth, height: DTHeight }, scene, false);
    dynamicTexture.hasAlpha = true;
    dynamicTexture.drawText(text, null, null, font, textColor, "transparent", true, true);

    const material = new StandardMaterial('TextPlaneMaterial', scene);
    material.backFaceCulling = false;
    material.diffuseColor = new Color3(1.0, 1.0, 1.0);
    material.emissiveColor = new Color3(1.0, 1.0, 1.0);
    material.alpha = 1.0;
    material.diffuseTexture = dynamicTexture;

    //Create plane and set dynamic texture as material
    const plane = MeshBuilder.CreatePlane("plane", { width: planeWidth, height: planeHeight }, scene);
    plane.material = material;

    return plane;
  }

  // https://forum.babylonjs.com/t/solved-coordinates-with-right-hand-rule/3747
  Axes(axisLength: number, fontType: string, fontSize: number, space: Space, scene: Scene): { axes: LinesMesh, xChar: Mesh, yChar: Mesh, zChar: Mesh } {

    const xText = (space == Space.LOCAL) ? "x" : "X";
    const yText = (space == Space.LOCAL) ? "y" : "Y";
    const zText = (space == Space.LOCAL) ? "z" : "Z";

    const charPosOffset = 1.08;
    const arrowAOffset = 0.05;
    const arrowBOffset = 0.01;
    const arrowA = axisLength * (1 - arrowAOffset);
    const arrowB = axisLength * arrowBOffset;

    // const textSize = (axisLength <= 3) ? axisLength / 10 : 3 / 10;
    const textSize = axisLength / 10;
    // console.log(`Debug BjsService Axes() textSize=`, textSize);

    const Red = Color4.FromColor3(Color3.Red());
    const Green = Color4.FromColor3(Color3.Green());
    const Blue = Color4.FromColor3(Color3.Blue());

    const axisX = [Vector3.Zero(), new Vector3(axisLength, 0, 0)];
    const axisXColor = [Red, Red];
    const xChar = this.fitTextToPlane(xText, "red", textSize, fontType, fontSize, scene);
    // const xChar = this.fitPlaneToText(xText, "red", textSize, fontType, fontSize, scene);
    xChar.position = new Vector3(charPosOffset * axisLength, 0, 0);
    // xChar.billboardMode = Mesh.BILLBOARDMODE_ALL;
    const xArrow = [new Vector3(arrowA, arrowB, 0),
    new Vector3(axisLength, 0, 0), new Vector3(arrowA, -arrowB, 0)];
    const xArrowColor = [Red, Red, Red];

    const axisY = [Vector3.Zero(), new Vector3(0, axisLength, 0)];
    const axisYColor = [Green, Green];
    const yChar = this.fitTextToPlane(yText, 'green', textSize, fontType, fontSize, scene);
    // const yChar = this.fitPlaneToText(yText, 'green', textSize, fontType, fontSize, scene);
    // yChar.position = new Vector3(0, 1.01 * axisLength, -0.05 * axisLength);
    yChar.position = new Vector3(0, charPosOffset * axisLength, 0);
    // yChar.billboardMode = Mesh.BILLBOARDMODE_ALL;
    const yArrow = [new Vector3(-arrowB, arrowA, 0),
    new Vector3(0, axisLength, 0), new Vector3(arrowB, arrowA, 0)];
    const yArrowColor = [Green, Green, Green];

    const axisZ = [Vector3.Zero(), new Vector3(0, 0, axisLength)];
    const axisZColor = [Blue, Blue];
    const zChar = this.fitTextToPlane(zText, 'blue', textSize, fontType, fontSize, scene);
    // const zChar = this.fitPlaneToText(zText, 'blue', textSize, fontType, fontSize, scene);
    // zChar.position = new Vector3(0, 0.05 * axisLength, 0.9 * axisLength);
    zChar.position = new Vector3(0, 0, charPosOffset * axisLength);
    // zChar.billboardMode = Mesh.BILLBOARDMODE_ALL;
    const zArrow = [new Vector3(0, -arrowB, arrowA),
    new Vector3(0, 0, axisLength), new Vector3(0, arrowB, arrowA)];
    const zArrowColor = [Blue, Blue, Blue];

    const axes = MeshBuilder.CreateLineSystem("worldAxes", { lines: [axisX, xArrow, axisY, yArrow, axisZ, zArrow], colors: [axisXColor, xArrowColor, axisYColor, yArrowColor, axisZColor, zArrowColor] }, scene);
    const matAxes = new StandardMaterial("matAxes", scene);
    matAxes.emissiveColor = new Color3(1, 1, 1);

    // https://doc.babylonjs.com/features/featuresDeepDive/mesh/transforms/
    // console.log(`Debug: Space=`, space)
    if (space == Space.WORLD) {
      // console.log(`Debug BjsService Axes() space=`, space);
      xChar.billboardMode = Mesh.BILLBOARDMODE_ALL;
      yChar.billboardMode = Mesh.BILLBOARDMODE_ALL;
      zChar.billboardMode = Mesh.BILLBOARDMODE_ALL;
    } else {
      // Mesh.BILLBOARDMODE_ALL fails if axes rotate; can"t use this mode!. Instead, allign each character face to be rectangular to each axis direction
      xChar.rotate(Axis.Y, Math.PI / 2.0, Space.LOCAL);
      yChar.rotate(Axis.Y, -Math.PI / 2.0, Space.LOCAL);
      zChar.rotate(Axis.Y, -Math.PI, Space.LOCAL);
    };

    // attach axis character to axes
    xChar.parent = axes;
    yChar.parent = axes;
    zChar.parent = axes;

    return { axes: axes, xChar: xChar, yChar: yChar, zChar: zChar };
  }

  quaternion(roAngle: number, rotAxis: Vector3): Quaternion {
    const c = Math.cos(roAngle / 2);
    const s = Math.sin(roAngle / 2);

    return (new Quaternion(rotAxis.x * s, rotAxis.y * s, rotAxis.z * s, c));
  }

  /**
   * Slugify text to generate URLs dynamically, from titles or metadata
   * @param text
   * @returns
   */
  slugify(text: string | null): string | null {
    if (text == null) return null;
    return text
      .toLowerCase()
      .trim()
      .replace(/[\s]+/g, '-')           // Replace spaces with hyphens
      .replace(/[^\w\-]+/g, '')         // Remove special characters
      .replace(/\-\-+/g, '-');          // Collapse multiple hyphens
  }

  /**
   * assuming text format /string/string/string
   * @param text
   * @returns
   */
  unslugifyA(text: string | null): string | null {

    if (text == null) return null;

    const results = text.replace(/\/(\w+)\/(\w+)\/(\w+)/, (_, p1, p2, p3) => {
      const hiphenToSpace = (s: string) => s.replace(/-/g, ' '); // replace - with space

      const cap = (s: string) => {
        const spaced = hiphenToSpace(s);
        return spaced.charAt(0).toUpperCase() + spaced.slice(1);
      };
      return `/${cap(p1)}/${cap(p2)}/${cap(p3)}`;

    });

    return results;
  }

/**
 * make the first character uppre case and the hyphen space for each path slug
 * @param text
 * @returns
 */
 unslugify(text: string): string {

  return (text.charAt(0).toUpperCase() + text.slice(1)).replace(/-/g, ' ');
 }


  async navigate(route: Nullable<string>[]): Promise<boolean | undefined> {

    // const url = route.join('/');
    // let results: boolean | undefined;

    const result = await this.router.navigate(route);
    return result;
    // this.router.navigate(route).then(
    //   (resolve) => {
    //     // console.log(`Debug SceneLoaderComponent: Succeeded in Navigating To`, url);
    //     results = resolve;
    //   },
    //   (reject) => {
    //     // console.warn(`Warning SceneLoaderComponent: Failed in navigating to`, url);
    //     results = reject;
    //   });

    // return results;
  }

}
