import { create, fetchText } from "/fe5/modules/index.js";

/**
 * const obj = await getToolObject("name");
 * positionYouWantToInject.append(obj.tool);
 * 
 * 当工具组件已经注入且**已经出现**在文档里面时，调用 obj.execute 启动工具，这确保了工具内部的script（像document.querySelector）不会出错。
 */

async function getToolObject(toolName) {

  const div = create("div")
    .setStyle("display", "flex")
    .setStyle("flexDirection", "column")
    .setStyle("alignItems", "center");

  const heading = create("h3")
    .appendTo(div);
  
  const toolDiv = create("info-box", ".tool-div")
    .appendTo(div);

  try {
  
    if(!toolName || toolName === "") throw new Error("Missing name");

    if(!/^[a-zA-Z0-9_-]*$/g.test(toolName)) throw new Error("Parameter unsafe, stop loading");

    toolDiv.setHTML(await fetchText(`/fe5/tools/${toolName}.html`));

  } catch(err) {
    console.error(err);
    toolDiv.setText(`tool:${toolName}加载失败\n${err}`);
  }

  const name = toolDiv.select("meta[name='tool-name']");
  heading.setText(name ? name.raw.content : null);

  return {
    tool: div.raw,
    name: name,
    execute: () => {

      const scripts = toolDiv.selectAll(".to-be-executed")
        .map(script => {
          const newScript = create("script")
            .setAttr("type", script.raw.type)
            .raw;

          newScript.textContent = script.raw.textContent;
          script.remove();
          return newScript;
      });

      toolDiv.append(...scripts);
    }
  };
}

export default getToolObject;
